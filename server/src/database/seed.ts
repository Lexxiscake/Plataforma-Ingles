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
import { ALPHABET_SEED } from "./seed-alphabet";
import { VOCAB_A1, VOCAB_A2, type VocabTuple } from "./seed-vocab-a";
import { VOCAB_B1, VOCAB_B2 } from "./seed-vocab-b";
import { IRREGULAR_VERBS } from "./seed-verbs";
import { GRAMMAR_A } from "./seed-grammar-a";
import { GRAMMAR_B } from "./seed-grammar-b";
import { IDIOM_SEED } from "./seed-idioms";

function slugify(seed: string): string {
  return seed
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
}

interface Inserted {
  id: string;
  word: string;
  meaning: string;
}

// MCQ determinista: respuesta correcta rotada entre posiciones para no sesgar.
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

  // 2. Usuarios de ejemplo (demo estudiante y admin)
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

  // 3. Ítems de contenido si todavía no existen
  const existingItems = await db.select().from(items).limit(1);
  const vocabByLevel = new Map<string, Inserted[]>();
  const verbInserted: { id: string; base: string; past: string; level: string }[] = [];
  const grammarSlugToId = new Map<string, string>();

  if (existingItems.length === 0) {
    for (const a of ALPHABET_SEED) {
      await db
        .insert(items)
        .values({
          slug: `alphabet-${a.letter.toLowerCase()}`,
          jlptLevel: "a1",
          module: "alphabet",
          type: "alphabet",
          content: {
            letter: a.letter,
            name: a.name,
            exampleWord: a.exampleWord,
            meaning: a.meaning,
            exampleEn: a.exampleEn,
            exampleEs: a.exampleEs,
          },
          difficulty: 1,
          status: "published",
        })
        .onConflictDoNothing();
    }

    const vocabLevels: [string, VocabTuple[]][] = [
      ["a1", VOCAB_A1],
      ["a2", VOCAB_A2],
      ["b1", VOCAB_B1],
      ["b2", VOCAB_B2],
    ];
    for (const [level, words] of vocabLevels) {
      const list: Inserted[] = [];
      for (const [word, meaning, category, exampleEn, exampleEs] of words) {
        const [inserted] = await db
          .insert(items)
          .values({
            slug: `vocab-${slugify(word)}`,
            jlptLevel: level,
            module: "vocabulary",
            type: "vocabulary",
            content: { word, meaning, categoryLabel: category, exampleEn, exampleEs },
            difficulty: 1,
            status: "published",
          })
          .onConflictDoNothing()
          .returning();
        if (inserted) list.push({ id: inserted.id, word, meaning });
      }
      vocabByLevel.set(level, list);
    }

    for (const v of IRREGULAR_VERBS) {
      const [inserted] = await db
        .insert(items)
        .values({
          slug: `verb-${slugify(v.base)}`,
          jlptLevel: v.level,
          module: "verb",
          type: "verb_irregular",
          content: {
            base: v.base,
            past: v.past,
            participle: v.participle,
            meaning: v.meaning,
            exampleEn: v.exampleEn,
            exampleEs: v.exampleEs,
          },
          difficulty: 2,
          status: "published",
        })
        .onConflictDoNothing()
        .returning();
      if (inserted) verbInserted.push({ id: inserted.id, base: v.base, past: v.past, level: v.level });
    }

    for (const g of [...GRAMMAR_A, ...GRAMMAR_B]) {
      const slug = `grammar-${g.level}-${slugify(g.title)}`;
      const [inserted] = await db
        .insert(items)
        .values({
          slug,
          jlptLevel: g.level,
          module: "grammar",
          type: "grammar",
          content: {
            title: g.title,
            explanation: g.explanation,
            examples: g.examples,
            commonMistakes: g.mistakes,
            tip: g.tip,
          },
          difficulty: 2,
          status: "published",
        })
        .onConflictDoNothing()
        .returning();
      if (inserted) grammarSlugToId.set(slug, inserted.id);
    }

    for (const [i, idm] of IDIOM_SEED.entries()) {
      await db
        .insert(items)
        .values({
          slug: `idiom-${slugify(idm.idiom)}-${i}`,
          jlptLevel: idm.level,
          module: "idiom",
          type: "idiom",
          content: {
            idiom: idm.idiom,
            meaning: idm.meaning,
            exampleEn: idm.exampleEn,
            exampleEs: idm.exampleEs,
            categoryLabel: idm.categoryLabel,
          },
          difficulty: 2,
          status: "published",
        })
        .onConflictDoNothing();
    }

    // 4. Repasos pendientes iniciales para cuenta demo
    const firstVocab = vocabByLevel.get("a1")?.[0];
    const pastDate = new Date(Date.now() - 60 * 60 * 1000);
    if (firstVocab) {
      await db
        .insert(reviews)
        .values({
          userId: demoUserId,
          itemId: firstVocab.id,
          easeFactor: 2.5,
          intervalDays: 1,
          nextReviewAt: pastDate,
          correctCount: 1,
          incorrectCount: 0,
          lastReviewedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        })
        .onConflictDoNothing();
    }

    // 5. Ejercicios derivados de los ítems (significado y pasado irregular)
    const exerciseRows: { module: string; itemId: string; question: string; options: string[]; correctIndex: number }[] = [];
    for (const [level, list] of vocabByLevel) {
      list.slice(0, 12).forEach((item, i) => {
        const distractors = [1, 2, 3].map((k) => list[(i + k * 7) % list.length]?.meaning).filter(Boolean) as string[];
        const { options, correctIndex } = mcq(distractors, item.meaning);
        exerciseRows.push({
          module: "vocabulary",
          itemId: item.id,
          question: `¿Qué significa "${item.word}"? (${level.toUpperCase()})`,
          options,
          correctIndex,
        });
      });
    }
    verbInserted.slice(0, 24).forEach((v, i) => {
      const distractors = [1, 2, 3].map((k) => verbInserted[(i + k * 11) % verbInserted.length]?.past).filter(Boolean) as string[];
      const { options, correctIndex } = mcq(distractors, v.past);
      exerciseRows.push({
        module: "verb",
        itemId: v.id,
        question: `¿Cuál es el pasado de "${v.base}"?`,
        options,
        correctIndex,
      });
    });

    for (const ex of exerciseRows) {
      const [createdEx] = await db
        .insert(exercises)
        .values({ module: ex.module, exerciseType: "multiple_choice", config: { question: ex.question, options: ex.options, correctIndex: ex.correctIndex } })
        .returning();
      await db.insert(exerciseItems).values({ exerciseId: createdEx.id, itemId: ex.itemId, role: "primary" });
    }

    // 6. Exámenes por nivel CEFR (vocabulario derivado + gramática + verbos)
    for (const [level, list] of vocabByLevel) {
      const [exam] = await db
        .insert(exams)
        .values({
          title: `Examen ${level.toUpperCase()} — Simulación completa`,
          jlptLevel: level,
          examType: "mini",
          durationMinutes: level === "a1" ? 10 : 15,
        })
        .returning();

      const [secVocab] = await db.insert(examSections).values({ examId: exam.id, sectionName: "Vocabulario", orderIndex: 1 }).returning();
      const [secGrammar] = await db.insert(examSections).values({ examId: exam.id, sectionName: "Gramática", orderIndex: 2 }).returning();
      const [secVerbs] = await db.insert(examSections).values({ examId: exam.id, sectionName: "Verbos", orderIndex: 3 }).returning();

      const vocabQs = list.slice(12, 18).map((item, i) => {
        const distractors = [1, 2, 3].map((k) => list[(i + k * 5 + 3) % list.length]?.meaning).filter(Boolean) as string[];
        const { options } = mcq(distractors, item.meaning);
        return { sectionId: secVocab.id, questionContent: { text: `¿Qué significa "${item.word}"?`, options }, correctAnswer: item.meaning };
      });
      await db.insert(examQuestions).values(vocabQs);

      const gqs = (GRAMMAR_EXAM_QUESTIONS[level] ?? []).map((q) => ({
        sectionId: secGrammar.id,
        questionContent: { text: q.text, options: q.options },
        correctAnswer: q.correct,
      }));
      if (gqs.length) await db.insert(examQuestions).values(gqs);

      const levelVerbs = verbInserted.filter((v) => v.level === level || v.level === "a1");
      const verbQs = levelVerbs.slice(0, 4).map((v, i) => {
        const distractors = [1, 2, 3].map((k) => verbInserted[(i + k * 13) % verbInserted.length]?.past).filter(Boolean) as string[];
        const { options } = mcq(distractors, v.past);
        return { sectionId: secVerbs.id, questionContent: { text: `Pasado de "${v.base}":`, options }, correctAnswer: v.past };
      });
      if (verbQs.length) await db.insert(examQuestions).values(verbQs);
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
