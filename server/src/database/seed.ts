import "../config/loadEnv";
import { eq } from "drizzle-orm";
import { db, ensureSchema, closeDatabase } from "./connection";
import {
  users,
  xpRules,
  items,
  exercises,
  exerciseItems,
  exams,
  examSections,
  examQuestions,
  reviews,
} from "./schema";
import { hashPassword } from "../utils/password";
import { randomBytes } from "crypto";
import { ALPHABET_SEED } from "./seed-alphabet";
import { VOCAB_A1, VOCAB_A2, type VocabTuple } from "./seed-vocab-a";
import { VOCAB_B1, VOCAB_B2 } from "./seed-vocab-b";
import { VOCAB_EXTRA_A1, VOCAB_EXTRA_A2 } from "./seed-vocab-extra-a";
import { VOCAB_EXTRA_B1, VOCAB_EXTRA_B2 } from "./seed-vocab-extra-b";
import { IRREGULAR_VERBS } from "./seed-verbs";
import { IRREGULAR_VERBS_EXTRA } from "./seed-verbs-extra";
import { GRAMMAR_A } from "./seed-grammar-a";
import { GRAMMAR_B } from "./seed-grammar-b";
import { GRAMMAR_EXTRA } from "./seed-grammar-extra";
import { IDIOM_SEED } from "./seed-idioms";
import { VOCAB2_A1, VOCAB2_A2 } from "./seed-vocab-extra2-a";
import { VOCAB2_B1, VOCAB2_B2, VOCAB2_C1 } from "./seed-vocab-extra2-b";
import { GRAMMAR_EXTRA2 } from "./seed-grammar-extra2";
import { IDIOMS_EXTRA } from "./seed-idioms-extra";
import { READING_SEED_EN } from "./seed-reading";
import { WRITING_SEED_EN, WRITING_MODEL_ANSWERS } from "./seed-writing";
import { DIALOGUES_EN } from "./seed-dialogues";

function slugify(seed: string): string {
  return seed
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
}

// MCQ determinista: rota la posición correcta entre opciones.
function mcq(options: string[], correct: string): { options: string[]; correctIndex: number } {
  const all = [correct, ...options.filter((o) => o !== correct)].slice(0, 4);
  const pos = all.length > 1 ? (correct.length + all[0].length) % all.length : 0;
  const out = [...all.slice(1, pos + 1), correct, ...all.slice(pos + 1)];
  return { options: out, correctIndex: out.indexOf(correct) };
}

const GRAMMAR_EXAM_QUESTIONS: Record<string, { text: string; options: string[]; correct: string }[]> = {
  a1: [
    { text: "I ___ a student.", options: ["is", "am", "are", "be"], correct: "am" },
    { text: "She ___ an apple every day.", options: ["eat", "eats", "eating", "ate"], correct: "eats" },
    { text: "___ you like coffee?", options: ["Does", "Is", "Do", "Are"], correct: "Do" },
    { text: "There ___ two dogs in the garden.", options: ["is", "are", "am", "be"], correct: "are" },
    { text: "He ___ swim very well.", options: ["can", "cans", "can to", "canning"], correct: "can" },
    { text: "___ are you from? — Spain.", options: ["Who", "Where", "When", "What"], correct: "Where" },
  ],
  a2: [
    { text: "Look! It ___ raining now.", options: ["is", "does", "was", "rain"], correct: "is" },
    { text: "We ___ to the beach last summer.", options: ["go", "gone", "went", "going"], correct: "went" },
    { text: "If it rains tomorrow, we ___ at home.", options: ["stay", "will stay", "stayed", "staying"], correct: "will stay" },
    { text: "My house is ___ than yours.", options: ["more big", "biggest", "bigger", "the big"], correct: "bigger" },
    { text: "You ___ stop when the light is red.", options: ["must", "musts", "to must", "musting"], correct: "must" },
    { text: "She ___ at 8 pm yesterday.", options: ["were watching TV", "was watching TV", "watched TV yesterday at 8", "watch TV"], correct: "was watching TV" },
  ],
  b1: [
    { text: "I have ___ sushi before.", options: ["never eat", "never eaten", "never ate yesterday", "eats never"], correct: "never eaten" },
    { text: "The house ___ in 1990.", options: ["built", "was built", "builds", "is build"], correct: "was built" },
    { text: "This is the man ___ called you.", options: ["which", "where", "who", "whose"], correct: "who" },
    { text: "I enjoy ___ in the evening.", options: ["to read", "reading", "read", "reads"], correct: "reading" },
    { text: "She has lived here ___ 2020.", options: ["for", "since", "from", "during"], correct: "since" },
    { text: "I used ___ smoke, but I quit.", options: ["to", "for", "at", "with"], correct: "to" },
  ],
  b2: [
    { text: "He ___ harder, he would have passed.", options: ["studied", "had studied", "studies", "studying"], correct: "had studied" },
    { text: "She told me she ___ help me tomorrow.", options: ["will", "would", "shall", "helps"], correct: "would" },
    { text: "Despite ___ tired, she finished the race.", options: ["of being", "she was", "being", "to be"], correct: "being" },
    { text: "He ___ forgotten his keys, I see them on the table.", options: ["must have", "must be", "must to have", "must have be"], correct: "must have" },
    { text: "I remember ___ him in 2019.", options: ["to meet", "meeting", "meet", "to meeting"], correct: "meeting" },
    { text: "You don't smoke, ___ you?", options: ["don't", "isn't it", "do", "aren't"], correct: "do" },
  ],
};

// Segunda tanda (examen oficial): bancos nuevos por nivel.
const GRAMMAR_EXAM_B: Record<string, { text: string; options: string[]; correct: string }[]> = {
  a1: [
    { text: "She has two brothers. ___ brothers are twins.", options: ["She", "Her", "Hers", "Her's"], correct: "Her" },
    { text: "___ is your birthday? — On June 5th.", options: ["When", "What time", "Where", "Who"], correct: "When" },
    { text: "I ___ up at six every day.", options: ["get", "gets", "got", "getting"], correct: "get" },
    { text: "There aren't ___ students today.", options: ["some", "any", "many of", "much"], correct: "any" },
    { text: "He is ___ engineer.", options: ["a", "an", "the", "— (sin artículo)"], correct: "an" },
    { text: "___ Fridays we have class.", options: ["In", "At", "On", "For"], correct: "On" },
  ],
  a2: [
    { text: "I have known him ___ ten years.", options: ["since", "for", "from", "during"], correct: "for" },
    { text: "She runs ___ than her brother.", options: ["fastest", "faster", "more fast", "the fastest"], correct: "faster" },
    { text: "All ___ students passed.", options: ["of the", "the", "some", "any"], correct: "the" },
    { text: "I study English ___ pass the exam.", options: ["for", "to", "at", "with"], correct: "to" },
    { text: "It was ___ a beautiful day that we stayed outside.", options: ["so", "such", "such a", "too"], correct: "such a" },
    { text: "___ you see the game last night?", options: ["Have", "Did", "Has", "Was"], correct: "Did" },
  ],
  b1: [
    { text: "Can you tell me where ___?", options: ["is the bank", "the bank is", "does the bank", "the bank does"], correct: "the bank is" },
    { text: "I got my hair ___ yesterday.", options: ["cut", "to cut", "cutting", "cuts"], correct: "cut" },
    { text: "I wish I ___ more money.", options: ["have", "had", "will have", "am having"], correct: "had" },
    { text: "___ , wash the rice. Then add water.", options: ["Because", "First", "So", "Although"], correct: "First" },
    { text: "I do ___ you! (enfatizando que sí entiendo)", options: ["understand", "am understand", "understands", "to understand"], correct: "understand" },
    { text: "She has been working here ___ 2019.", options: ["for", "since", "from", "during"], correct: "since" },
  ],
  b2: [
    { text: "If you had listened, you ___ the answer now.", options: ["would know", "would have known", "will know", "knew"], correct: "would know" },
    { text: "Never ___ I felt so proud.", options: ["have", "I have", "did", "do"], correct: "have" },
    { text: "Walking home, ___ saw an accident.", options: ["an accident was seen", "I saw an accident", "was seen an accident", "saw an accident"], correct: "I saw an accident" },
    { text: "It was Ana ___ told me the news.", options: ["which", "who", "whom", "that she"], correct: "who" },
    { text: "She has ___ working since dawn.", options: ["been", "be", "being", "was"], correct: "been" },
    { text: "He said he ___ call me the next day.", options: ["will", "would", "shall", "calls"], correct: "would" },
  ],
};

export async function runSeed(): Promise<void> {
  await ensureSchema();

  // 1. Reglas XP
  const rules: [string, number][] = [
    ["review_quality_fail", 2],
    ["review_quality_3", 5],
    ["review_quality_4", 10],
    ["review_quality_5", 15],
    ["lesson_complete", 30],
    ["exam_mini_complete", 40],
    ["exam_unit_complete", 80],
    ["exam_full_complete", 150],
  ];
  for (const [actionCode, xpValue] of rules) {
    await db.insert(xpRules).values({ actionCode, xpValue }).onConflictDoNothing();
  }

  // 2. Usuarios demo/admin
  const existingDemo = await db.select().from(users).where(eq(users.email, "demo@english.local"));
  let demoUserId = existingDemo[0]?.id;
  if (!demoUserId) {
    const [created] = await db
      .insert(users)
      .values({
        email: "demo@english.local",
        username: "estudiante",
        passwordHash: await hashPassword("demo12345"),
        role: "student",
      })
      .returning();
    demoUserId = created.id;
  }
  const existingAdmin = await db.select().from(users).where(eq(users.email, "admin@english.local"));
  if (existingAdmin.length === 0) {
    await db.insert(users).values({
      email: "admin@english.local",
      username: "admin",
      passwordHash: await hashPassword("admin12345"),
      role: "admin",
    });
  }

  // En producción las cuentas demo quedan inhabilitadas (contraseña aleatoria
  // desconocida + rol estudiante): nadie puede entrar a una cuenta compartida.
  if (process.env.NODE_ENV === "production") {
    for (const email of ["demo@english.local", "admin@english.local"]) {
      await db
        .update(users)
        .set({ passwordHash: await hashPassword(randomBytes(32).toString("hex")), role: "student" })
        .where(eq(users.email, email));
    }
  }

  // 3. Ítems — idempotente por slug (en BD existente solo entran los nuevos)
  const insertItem = (values: typeof items.$inferInsert) =>
    db.insert(items).values(values).onConflictDoNothing();

  for (const a of ALPHABET_SEED) {
    await insertItem({
      slug: `alphabet-${a.letter.toLowerCase()}`,
      jlptLevel: "a1",
      module: "alphabet",
      type: "alphabet",
      content: { letter: a.letter, name: a.name, exampleWord: a.exampleWord, meaning: a.meaning, exampleEn: a.exampleEn, exampleEs: a.exampleEs },
      difficulty: 1,
      status: "published",
    });
  }

  const vocabLevels: [string, VocabTuple[]][] = [
    ["a1", [...VOCAB_A1, ...VOCAB_EXTRA_A1, ...VOCAB2_A1]],
    ["a2", [...VOCAB_A2, ...VOCAB_EXTRA_A2, ...VOCAB2_A2]],
    ["b1", [...VOCAB_B1, ...VOCAB_EXTRA_B1, ...VOCAB2_B1]],
    ["b2", [...VOCAB_B2, ...VOCAB_EXTRA_B2, ...VOCAB2_B2]],
    ["c1", [...VOCAB2_C1]],
  ];
  for (const [level, words] of vocabLevels) {
    for (const [word, meaning, category, exampleEn, exampleEs] of words) {
      await insertItem({
        slug: `vocab-${slugify(word)}`,
        jlptLevel: level,
        module: "vocabulary",
        type: "vocabulary",
        content: { word, meaning, categoryLabel: category, exampleEn, exampleEs },
        difficulty: 1,
        status: "published",
      });
    }
  }

  for (const v of [...IRREGULAR_VERBS, ...IRREGULAR_VERBS_EXTRA]) {
    await insertItem({
      slug: `verb-${slugify(v.base)}`,
      jlptLevel: v.level,
      module: "verb",
      type: "verb_irregular",
      content: { base: v.base, past: v.past, participle: v.participle, meaning: v.meaning, exampleEn: v.exampleEn, exampleEs: v.exampleEs },
      difficulty: 2,
      status: "published",
    });
  }

  for (const g of [...GRAMMAR_A, ...GRAMMAR_B, ...GRAMMAR_EXTRA, ...GRAMMAR_EXTRA2]) {
    await insertItem({
      slug: `grammar-${g.level}-${slugify(g.title)}`,
      jlptLevel: g.level,
      module: "grammar",
      type: "grammar",
      content: { title: g.title, explanation: g.explanation, examples: g.examples, commonMistakes: g.mistakes, tip: g.tip },
      difficulty: 2,
      status: "published",
    });
  }

  for (const [i, idm] of [...IDIOM_SEED, ...IDIOMS_EXTRA].entries()) {
    await insertItem({
      slug: `idiom-${slugify(idm.idiom)}-${i}`,
      jlptLevel: idm.level,
      module: "idiom",
      type: "idiom",
      content: { idiom: idm.idiom, meaning: idm.meaning, exampleEn: idm.exampleEn, exampleEs: idm.exampleEs, categoryLabel: idm.categoryLabel },
      difficulty: 2,
      status: "published",
    });
  }


  // Lecturas graduadas (módulo reading)
  for (const r of READING_SEED_EN) {
    await insertItem({
      slug: r.slug,
      jlptLevel: r.level,
      module: "reading",
      type: "reading",
      content: { title: r.title, paragraphs: r.paragraphs, translations: r.translations, questions: r.questions },
      difficulty: 2,
      status: "published",
    });
  }

  // Escritura guiada (módulo writing)
  for (const w of WRITING_SEED_EN) {
    await insertItem({
      slug: w.slug,
      jlptLevel: w.level,
      module: "writing",
      type: "writing",
      content: { title: w.title, promptEs: w.promptEs, mustUse: w.mustUse, starters: w.starters, minWords: w.minWords, targetLabel: w.targetLabel, targetRegex: w.targetRegex, modelAnswer: WRITING_MODEL_ANSWERS[w.slug] ?? "" },
      difficulty: 2,
      status: "published",
    });
  }

  // Backfill: prompts ya sembrados sin respuesta modelo
  for (const row of await db.select().from(items).where(eq(items.module, "writing"))) {
    const model = WRITING_MODEL_ANSWERS[row.slug];
    const content = row.content as Record<string, unknown>;
    if (model && !content.modelAnswer) {
      await db.update(items).set({ content: { ...content, modelAnswer: model } }).where(eq(items.id, row.id));
    }
  }

  // Comprensión auditiva: derivada de las frases ejemplo del vocabulario
  const vocabForListening = await db.select().from(items).where(eq(items.module, "vocabulary"));
  for (const level of ["a1", "a2", "b1", "b2", "c1"]) {
    const rows = vocabForListening.filter((r) => r.jlptLevel === level && (r.content as any).exampleEn).slice(0, 12);
    for (const [i, row] of rows.entries()) {
      const c = row.content as any;
      await insertItem({
        slug: `listening-${level}-${i}`,
        jlptLevel: level,
        module: "listening",
        type: "listening",
        content: { audioText: c.exampleEn, transcript: c.exampleEn, translation: c.exampleEs, word: c.word, meaning: c.meaning },
        difficulty: 2,
        status: "published",
      });
    }
  }

  // Diálogos de comprensión auditiva (módulo listening, formato especial)
  for (const d of DIALOGUES_EN) {
    await insertItem({
      slug: `dialogue-${d.slug}`,
      jlptLevel: d.level,
      module: "listening",
      type: "listening_dialogue",
      content: { dialogue: d.lines, question: d.question, options: d.options, correctIndex: d.correctIndex, audioText: d.lines.map((l) => l.text).join(" "), meaning: d.question, transcript: d.lines[0]?.text ?? "", translation: d.lines[0]?.translation ?? "" },
      difficulty: 2,
      status: "published",
    });
  }

  // Mapas desde la BD
  const allItems = await db.select().from(items);
  const byModule = (m: string) => allItems.filter((r) => r.module === m);
  const vocabByLevel = new Map<string, { id: string; word: string; meaning: string }[]>();
  for (const level of ["a1", "a2", "b1", "b2"]) {
    vocabByLevel.set(
      level,
      byModule("vocabulary")
        .filter((r) => r.jlptLevel === level)
        .map((r) => ({ id: r.id, word: String((r.content as any).word ?? ""), meaning: String((r.content as any).meaning ?? "") }))
    );
  }
  const verbRows = byModule("verb").map((r) => ({
    id: r.id,
    base: String((r.content as any).base ?? ""),
    past: String((r.content as any).past ?? ""),
    level: r.jlptLevel,
  }));

  // 4. Repaso inicial demo
  const firstVocab = vocabByLevel.get("a1")?.[0];
  if (firstVocab) {
    await db.insert(reviews).values({
      userId: demoUserId, itemId: firstVocab.id, easeFactor: 2.5, intervalDays: 1,
      nextReviewAt: new Date(Date.now() - 60 * 60 * 1000), correctCount: 1, incorrectCount: 0,
      lastReviewedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    }).onConflictDoNothing();
  }

  // 5. Ejercicios derivados — deduplicados por pregunta
  const exerciseRows: { module: string; itemId: string; question: string; options: string[]; correctIndex: number; explanation?: string }[] = [];
  for (const [level, list] of vocabByLevel) {
    list.slice(0, 20).forEach((item, i) => {
      const distractors = [1, 2, 3].map((k) => list[(i + k * 7) % list.length]?.meaning).filter(Boolean) as string[];
      const { options, correctIndex } = mcq(distractors, item.meaning);
      exerciseRows.push({ module: "vocabulary", itemId: item.id, question: `¿Qué significa "${item.word}"? (${level.toUpperCase()})`, options, correctIndex, explanation: `«${item.word}» significa ${item.meaning}.` });
    });
  }
  verbRows.slice(0, 40).forEach((v, i) => {
    const distractors = [1, 2, 3].map((k) => verbRows[(i + k * 11) % verbRows.length]?.past).filter(Boolean) as string[];
    const { options, correctIndex } = mcq(distractors, v.past);
    exerciseRows.push({ module: "verb", itemId: v.id, question: `¿Cuál es el pasado de "${v.base}"?`, options, correctIndex, explanation: `El pasado de ${v.base} es ${v.past}.` });
  });

  const existingQuestions = new Set(
    (await db.select().from(exercises)).map((e) => String((e.config as any)?.question ?? ""))
  );
  for (const ex of exerciseRows) {
    if (existingQuestions.has(ex.question)) continue;
    const [createdEx] = await db.insert(exercises).values({
      module: ex.module, exerciseType: "multiple_choice",
      config: { question: ex.question, options: ex.options, correctIndex: ex.correctIndex, ...(ex.explanation ? { explanation: ex.explanation } : {}) },
    }).returning();
    await db.insert(exerciseItems).values({ exerciseId: createdEx.id, itemId: ex.itemId, role: "primary" });
    existingQuestions.add(ex.question);
  }

  // 6. Exámenes por nivel (se crean solo si falta el título)
  const existingTitles = new Set((await db.select().from(exams)).map((e) => e.title));
  const derivedVocabQs = (list: { word: string; meaning: string }[], offset: number, count: number) =>
    list.slice(offset, offset + count).map((item, i) => {
      const distractors = [1, 2, 3].map((k) => list[(i + k * 5 + 3) % list.length]?.meaning).filter(Boolean) as string[];
      const { options } = mcq(distractors, item.meaning);
      return { text: `¿Qué significa "${item.word}"?`, options, correct: item.meaning };
    });

  for (const level of ["a1", "a2", "b1", "b2"]) {
    const list = vocabByLevel.get(level) ?? [];
    const levelVerbs = verbRows.filter((v) => v.level === level || v.level === "a1");
    const verbQsFor = (rows: typeof levelVerbs, n: number, offset: number) =>
      rows.slice(offset, offset + n).map((v, i) => {
        const distractors = [1, 2, 3].map((k) => verbRows[(i + k * 13) % verbRows.length]?.past).filter(Boolean) as string[];
        const { options } = mcq(distractors, v.past);
        return { text: `Pasado de "${v.base}":`, options, correct: v.past };
      });

    const defs: { title: string; minutes: number; sections: { name: string; qs: { text: string; options: string[]; correct: string }[] }[] }[] = [
      {
        title: `Examen ${level.toUpperCase()} — Simulación completa`,
        minutes: level === "a1" ? 10 : 15,
        sections: [
          { name: "Vocabulario", qs: derivedVocabQs(list, 12, 6) },
          { name: "Gramática", qs: (GRAMMAR_EXAM_QUESTIONS[level] ?? []).map((q) => ({ text: q.text, options: q.options, correct: q.correct })) },
          { name: "Verbos", qs: verbQsFor(levelVerbs, 4, 0) },
        ],
      },
      {
        title: `Prueba oficial estilo ${level.toUpperCase()} — Gramática y vocabulario`,
        minutes: 20,
        sections: [
          { name: "Vocabulario", qs: derivedVocabQs(list, 60, 8) },
          { name: "Gramática", qs: (GRAMMAR_EXAM_B[level] ?? []).map((q) => ({ text: q.text, options: q.options, correct: q.correct })) },
          { name: "Verbos", qs: verbQsFor(verbRows, 5, 20) },
        ],
      },
    ];

    for (const def of defs) {
      if (existingTitles.has(def.title)) continue;
      const [exam] = await db.insert(exams).values({
        title: def.title, jlptLevel: level, examType: "mini", durationMinutes: def.minutes,
      }).returning();
      let order = 1;
      for (const sec of def.sections) {
        const [section] = await db.insert(examSections).values({ examId: exam.id, sectionName: sec.name, orderIndex: order++ }).returning();
        if (sec.qs.length) {
          await db.insert(examQuestions).values(sec.qs.map((q) => ({
            sectionId: section.id,
            questionContent: { text: q.text, options: q.options },
            correctAnswer: q.correct,
          })));
        }
      }
    }
  }
}

if (require.main === module) {
  runSeed()
    .then(async () => {
      console.log("Seed completado correctamente.");
      await closeDatabase();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error("Error ejecutando seed:", err);
      await closeDatabase();
      process.exit(1);
    });
}
