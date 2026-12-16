import { reviewRepository } from "../repositories/reviewRepository";
import { itemRepository } from "../repositories/itemRepository";
import { studySessionRepository } from "../repositories/studySessionRepository";
import { favoriteRepository } from "../repositories/favoriteRepository";
import { gamificationService } from "./gamificationService";
import { AppError } from "../utils/AppError";

export type ReviewQuality = 0 | 1 | 2 | 3 | 4 | 5;

interface SrsState {
  easeFactor: number;
  intervalDays: number;
  correctCount: number;
  incorrectCount: number;
}

export function calculateNextState(state: SrsState, quality: ReviewQuality): SrsState {
  const next = { ...state };
  if (quality < 3) {
    next.intervalDays = 1;
    next.easeFactor = Math.max(1.3, next.easeFactor - 0.2);
    next.incorrectCount += 1;
  } else {
    if (next.intervalDays === 0) next.intervalDays = 1;
    else if (next.intervalDays === 1) next.intervalDays = 6;
    else next.intervalDays = Math.round(next.intervalDays * next.easeFactor);
    const deltaEase = 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02);
    next.easeFactor = Math.max(1.3, next.easeFactor + deltaEase);
    next.correctCount += 1;
  }
  return next;
}

function actionCodeForQuality(quality: ReviewQuality): string {
  if (quality >= 3) return `review_quality_${quality}`;
  return "review_quality_fail";
}

export const srsService = {
  async submitReview(userId: string, itemId: string, quality: ReviewQuality) {
    const item = await itemRepository.findById(itemId);
    if (!item) throw new AppError(404, "NOT_FOUND", "Ítem no encontrado.");

    const existing = await reviewRepository.findByUserAndItem(userId, itemId);
    const now = new Date();

    const currentState: SrsState = existing
      ? { easeFactor: existing.easeFactor, intervalDays: existing.intervalDays, correctCount: existing.correctCount, incorrectCount: existing.incorrectCount }
      : { easeFactor: 2.5, intervalDays: 0, correctCount: 0, incorrectCount: 0 };

    const nextState = calculateNextState(currentState, quality);
    const nextReviewAt = new Date(now.getTime() + nextState.intervalDays * 24 * 60 * 60 * 1000);

    const reviewResult = existing
      ? await reviewRepository.update(existing.id, { ...nextState, nextReviewAt, lastReviewedAt: now })
      : await reviewRepository.create({ userId, itemId, ...nextState, nextReviewAt, lastReviewedAt: now });

    const actionCode = actionCodeForQuality(quality);
    const xpResult = await gamificationService.applyXP(userId, actionCode);
    await gamificationService.updateStreakIfNeeded(userId);
    await studySessionRepository.recordActivity(userId, item.module, xpResult?.xpAwarded ?? 0);

    return { review: reviewResult, xp: xpResult };
  },

  getPendingQueue(userId: string) {
    return reviewRepository.findPendingQueue(userId);
  },

  async getPendingCount(userId: string) {
    return { count: await reviewRepository.countPending(userId) };
  },

  postpone(userId: string, itemId: string) {
    const snoozedUntil = new Date(Date.now() + 60 * 60 * 1000);
    return reviewRepository.createSnooze(userId, itemId, snoozedUntil);
  },

  async getDeck(userId: string, filters: { module?: string; level?: string; favorites?: boolean; limit?: number }) {
    let itemIds: string[] | undefined;
    if (filters.favorites) {
      const favs = await favoriteRepository.listForUser(userId);
      itemIds = favs.map((f) => f.itemId);
    }
    return reviewRepository.findDeck({ module: filters.module, level: filters.level, itemIds, limit: filters.limit ?? 20 });
  },
};
