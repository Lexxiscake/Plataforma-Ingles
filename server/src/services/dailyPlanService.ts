import { eq, and, notInArray, sql } from "drizzle-orm";
import { db } from "../database/connection";
import { items, reviews } from "../database/schema";
import { dailyPlanRepository } from "../repositories/dailyPlanRepository";
import { srsService } from "./srsService";
import { gamificationService } from "./gamificationService";
import { AppError } from "../utils/AppError";

const PASS_THRESHOLD = 0.7;
const MAX_ANSWER_LENGTH = 25;

interface PlanSection {
  label: string;
  items: { id: string; content: Record<string, unknown> }[];
}

async function pickNewItems(userId: string, module: string, level: string | null, limit: number) {
  const reviewedIds = await db
    .select({ itemId: reviews.itemId })
    .from(reviews)
    .where(eq(reviews.userId, userId))
    .then((r) => r.map((x) => x.itemId));

  const conditions = [eq(items.module, module), eq(items.status, "published")];
  if (level) conditions.push(eq(items.jlptLevel, level));
  if (reviewedIds.length > 0) conditions.push(notInArray(items.id, reviewedIds));

  // Secuencial por orden de inserción (currículo): primero lo básico no repasado,
  // respetando prerrequisitos en vez de muestreo aleatorio para principiantes.
  return db.select().from(items).where(and(...conditions)).orderBy(items.createdAt, items.id).limit(limit);
}

async function buildSections(userId: string, level: string): Promise<Record<string, PlanSection>> {
  // El alfabeto es transversal a todos los niveles CEFR: se mantiene sin filtro de nivel.
  const [vocabulary, alphabet, verbs, idioms, grammar] = await Promise.all([
    pickNewItems(userId, "vocabulary", level, 4),
    pickNewItems(userId, "alphabet", null, 2),
    pickNewItems(userId, "verb", level, 2),
    pickNewItems(userId, "idiom", level, 2),
    pickNewItems(userId, "grammar", level, 2),
  ]);

  const pendingEntries = await srsService.getPendingQueue(userId);
  const pendingSlice = (pendingEntries as any[]).slice(0, 5);

  const mapItems = (rows: any[]) => rows.map((i) => ({ id: i.id, content: i.content as Record<string, unknown> }));
  return {
    vocabulary: { label: "Vocabulario nuevo", items: mapItems(vocabulary) },
    reviewPending: {
      label: "Repaso pendiente",
      items: pendingSlice.map((r) => ({ id: r.itemId, content: r.content as Record<string, unknown> })),
    },
    alphabet: { label: "Alfabeto y sonidos", items: mapItems(alphabet) },
    verbs: { label: "Verbos y tiempos", items: mapItems(verbs) },
    idioms: { label: "Expresiones reales", items: mapItems(idioms) },
    grammar: { label: "Gramática", items: mapItems(grammar) },
  };
}

function shortAnswerFor(content: any): string | null {
  if (content.meaning) return content.meaning;
  if (content.explanation) {
    if (content.explanation.length <= MAX_ANSWER_LENGTH) return content.explanation;
    return null;
  }
  return null;
}

function questionTextFor(content: any): string {
  const display = content.word ?? content.letter ?? content.idiom ?? content.base ?? content.title ?? "esto";
  if (content.meaning) return `¿Qué significa "${display}"?`;
  if (content.explanation) return `¿Qué regla se usa en "${display}"?`;
  return `¿Qué sabes sobre "${display}"?`;
}

function buildQuiz(sections: Record<string, PlanSection>) {
  const allItems = Object.values(sections).flatMap((s) => s.items);
  const answerPool = allItems.map((i) => shortAnswerFor(i.content as any)).filter((a): a is string => a !== null);

  const quiz: { itemId: string; question: string; options: string[]; correctAnswer: string }[] = [];

  for (const item of allItems) {
    const content = item.content as any;
    const correctAnswer = shortAnswerFor(content);
    if (!correctAnswer) continue;

    const distractors = [...new Set(answerPool.filter((a) => a !== correctAnswer))]
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    if (distractors.length < 1) continue;

    const options = [correctAnswer, ...distractors].sort(() => Math.random() - 0.5);
    quiz.push({ itemId: item.id, question: questionTextFor(content), options, correctAnswer });
  }

  return quiz;
}

export const dailyPlanService = {
  async getTodayPlan(userId: string, level: string) {
    const existing = await dailyPlanRepository.findForToday(userId, level);
    if (existing) return existing;

    const sections = await buildSections(userId, level);
    const quizItems = buildQuiz(sections);

    const created = await dailyPlanRepository.create({ userId, level, sections, quizItems });
    return created ?? (await dailyPlanRepository.findForToday(userId, level));
  },

  async submitQuiz(userId: string, planId: string, answers: Record<string, string>) {
    const plan = await dailyPlanRepository.findById(planId);
    if (!plan) throw new AppError(404, "NOT_FOUND", "Plan no encontrado.");
    if (plan.userId !== userId) throw new AppError(403, "FORBIDDEN", "Este plan no te pertenece.");

    const quizItems = plan.quizItems as { itemId: string; correctAnswer: string }[];
    let correct = 0;
    for (const q of quizItems) {
      if (answers[q.itemId] === q.correctAnswer) correct++;
    }
    const score = quizItems.length > 0 ? Math.round((correct / quizItems.length) * 100) : 0;
    const passed = score / 100 >= PASS_THRESHOLD;

    const updated = await dailyPlanRepository.markResult(planId, score, passed);

    let xp = null;
    if (passed && !plan.completed) {
      xp = await gamificationService.applyXP(userId, "lesson_complete");
      await gamificationService.updateStreakIfNeeded(userId);
    }

    return { plan: updated, score, passed, correct, total: quizItems.length, xp };
  },
};
