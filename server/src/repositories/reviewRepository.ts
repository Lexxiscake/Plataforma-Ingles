import { eq, and, lte, sql } from "drizzle-orm";
import { db } from "../database/connection";
import { reviews, reviewSnoozes, items } from "../database/schema";

export const reviewRepository = {
  findByUserAndItem(userId: string, itemId: string) {
    return db
      .select()
      .from(reviews)
      .where(and(eq(reviews.userId, userId), eq(reviews.itemId, itemId)))
      .then((r) => r[0] ?? null);
  },

  create(data: {
    userId: string; itemId: string; easeFactor: number; intervalDays: number;
    nextReviewAt: Date; correctCount: number; incorrectCount: number; lastReviewedAt: Date;
  }) {
    return db.insert(reviews).values(data).returning().then((r) => r[0]);
  },

  update(id: string, data: Partial<typeof reviews.$inferInsert>) {
    return db.update(reviews).set(data).where(eq(reviews.id, id)).returning().then((r) => r[0]);
  },

  // Devuelve la fila de review CON el contenido del ítem ya incluido (join),
  // para que el frontend nunca tenga que adivinar de qué módulo viene cada
  // ítem pendiente — corrige el bug donde ítems no-kanji mostraban "?".
  async findPendingQueue(userId: string, batchSize = 50) {
    const rows = await db
      .select({
        reviewId: reviews.id,
        itemId: reviews.itemId,
        easeFactor: reviews.easeFactor,
        intervalDays: reviews.intervalDays,
        nextReviewAt: reviews.nextReviewAt,
        module: items.module,
        content: items.content,
      })
      .from(reviews)
      .innerJoin(items, eq(items.id, reviews.itemId))
      .where(and(eq(reviews.userId, userId), lte(reviews.nextReviewAt, sql`NOW()`)))
      .orderBy(reviews.nextReviewAt)
      .limit(batchSize);

    // Excluir ítems con snooze vigente
    const snoozed = await db
      .select({ itemId: reviewSnoozes.itemId })
      .from(reviewSnoozes)
      .where(and(eq(reviewSnoozes.userId, userId), sql`${reviewSnoozes.snoozedUntil} > NOW()`));
    const snoozedIds = new Set(snoozed.map((s) => s.itemId));

    return rows.filter((r) => !snoozedIds.has(r.itemId));
  },

  countPending(userId: string) {
    return db
      .select()
      .from(reviews)
      .where(and(eq(reviews.userId, userId), lte(reviews.nextReviewAt, sql`NOW()`)))
      .then((r) => r.length);
  },

  createSnooze(userId: string, itemId: string, snoozedUntil: Date) {
    return db.insert(reviewSnoozes).values({ userId, itemId, snoozedUntil }).returning().then((r) => r[0]);
  },

  async findDeck(filters: { module?: string; level?: string; itemIds?: string[]; limit: number }) {
    const conditions = [eq(items.status, "published")];
    if (filters.module) conditions.push(eq(items.module, filters.module));
    if (filters.level) conditions.push(eq(items.jlptLevel, filters.level));
    if (filters.itemIds && filters.itemIds.length > 0) {
      const { inArray } = await import("drizzle-orm");
      conditions.push(inArray(items.id, filters.itemIds));
    }
    return db.select().from(items).where(and(...conditions)).limit(filters.limit);
  },
};
