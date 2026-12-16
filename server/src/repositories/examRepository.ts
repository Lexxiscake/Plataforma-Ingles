import { eq, and } from "drizzle-orm";
import { db } from "../database/connection";
import {
  exams, examSections, examQuestions, examAttempts, examAnswers,
} from "../database/schema";

export const examRepository = {
  listByFilters(jlptLevel?: string, examType?: string) {
    const conditions = [];
    if (jlptLevel) conditions.push(eq(exams.jlptLevel, jlptLevel));
    if (examType) conditions.push(eq(exams.examType, examType));
    return conditions.length
      ? db.select().from(exams).where(and(...conditions))
      : db.select().from(exams);
  },

  findById(id: string) {
    return db.select().from(exams).where(eq(exams.id, id)).then((r) => r[0] ?? null);
  },

  findSectionsWithQuestions(examId: string) {
    return db
      .select()
      .from(examSections)
      .where(eq(examSections.examId, examId))
      .orderBy(examSections.orderIndex);
  },

  findQuestionsBySection(sectionId: string) {
    return db.select().from(examQuestions).where(eq(examQuestions.sectionId, sectionId));
  },

  findQuestionById(id: string) {
    return db.select().from(examQuestions).where(eq(examQuestions.id, id)).then((r) => r[0] ?? null);
  },

  createAttempt(data: { userId: string; examId: string }) {
    return db.insert(examAttempts).values(data).returning().then((r) => r[0]);
  },

  findAttemptById(id: string) {
    return db.select().from(examAttempts).where(eq(examAttempts.id, id)).then((r) => r[0] ?? null);
  },

  submitAttempt(id: string, score: number, sectionScores: Record<string, unknown>) {
    return db
      .update(examAttempts)
      .set({ submittedAt: new Date(), score, sectionScores })
      .where(eq(examAttempts.id, id))
      .returning()
      .then((r) => r[0]);
  },

  upsertAnswer(data: { attemptId: string; questionId: string; givenAnswer: unknown; isCorrect: boolean }) {
    return db
      .insert(examAnswers)
      .values(data)
      .onConflictDoNothing()
      .returning();
  },

  findAnswersForAttempt(attemptId: string) {
    return db.select().from(examAnswers).where(eq(examAnswers.attemptId, attemptId));
  },

  // Excluye level_test del historial — DATABASE_ADDENDUM_v1.1.md §4
  findAttemptHistory(userId: string) {
    return db
      .select()
      .from(examAttempts)
      .innerJoin(exams, eq(examAttempts.examId, exams.id))
      .where(and(eq(examAttempts.userId, userId), eq(exams.examType, "mini")))
      .then(() => this.findAttemptHistoryReal(userId));
  },

  findAttemptHistoryReal(userId: string) {
    return db
      .select()
      .from(examAttempts)
      .innerJoin(exams, eq(examAttempts.examId, exams.id))
      .where(eq(examAttempts.userId, userId));
  },
};
