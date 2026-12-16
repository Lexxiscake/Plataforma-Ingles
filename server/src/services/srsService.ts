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

// SRS mejorado (inspirado en FSRS + pasos de aprendizaje tipo Anki):
// - `easeFactor` almacena la ESTABILIDAD S (días): tiempo estimado hasta que la
//   memoria cae al ~90 %. Crece rápido con aciertos fáciles y se castiga al fallar.
// - Fallo (q<3): vuelve en 10 minutos (paso de aprendizaje) y la estabilidad se reduce.
// - Difícil (q=3): intervalo ×1.2. Bueno (q=4): ×~1.6 sobre la estabilidad.
//   Fácil (q=5): ×~2.8. Tope 365 días. Primera vez: q>=3 gradúa a 1 día.
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_INTERVAL_DAYS = 365;

export interface NextSrsState extends SrsState {
  dueInMs: number;
}

export function calculateNextState(state: SrsState, quality: ReviewQuality): NextSrsState {
  const stability = Math.max(0.5, state.easeFactor || 2.5);
  const currentInterval = Math.max(0, state.intervalDays);

  if (quality < 3) {
    return {
      easeFactor: Math.max(1.3, stability * 0.5),
      intervalDays: 0,
      correctCount: state.correctCount,
      incorrectCount: state.incorrectCount + 1,
      dueInMs: 10 * 60 * 1000, // paso de aprendizaje: reaparece en 10 min
    };
  }

  let intervalDays: number;
  if (currentInterval === 0) {
    intervalDays = 1; // graduación de ítem nuevo
  } else if (quality === 3) {
    intervalDays = Math.max(1, Math.round(currentInterval * 1.2));
  } else if (quality === 4) {
    intervalDays = Math.max(2, Math.round(stability * 1.6));
  } else {
    intervalDays = Math.max(4, Math.round(stability * 2.8));
  }
  intervalDays = Math.min(MAX_INTERVAL_DAYS, intervalDays);

  return {
    easeFactor: Math.max(1.3, Math.min(MAX_INTERVAL_DAYS, intervalDays * (quality === 5 ? 1.1 : 1))),
    intervalDays,
    correctCount: state.correctCount + 1,
    incorrectCount: state.incorrectCount,
    dueInMs: intervalDays * DAY_MS,
  };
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

    const { dueInMs, ...nextState } = calculateNextState(currentState, quality);
    const nextReviewAt = new Date(now.getTime() + dueInMs);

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
