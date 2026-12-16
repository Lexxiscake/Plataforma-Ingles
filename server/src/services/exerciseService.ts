import { exerciseRepository } from "../repositories/exerciseRepository";
import { srsService } from "./srsService";
import { AppError } from "../utils/AppError";

function correctnessToQuality(isCorrect: boolean, attemptsUsed: number): 0 | 2 | 4 | 5 {
  if (!isCorrect) return 0;
  if (attemptsUsed === 1) return 5;
  return attemptsUsed === 2 ? 4 : 2;
}

export const exerciseService = {
  listByModule(module: string, level?: string) {
    return exerciseRepository.listByModuleAndLevel(module, level);
  },

  async getById(exerciseId: string) {
    const exercise = await exerciseRepository.findById(exerciseId);
    if (!exercise) throw new AppError(404, "NOT_FOUND", "Ejercicio no encontrado.");
    const relatedItems = await exerciseRepository.findItemsForExercise(exerciseId);
    return { ...exercise, items: relatedItems };
  },

  getByItemId(itemId: string) {
    return exerciseRepository.findByItemId(itemId);
  },

  async submit(userId: string, exerciseId: string, isCorrect: boolean, attemptsUsed = 1) {
    const exercise = await exerciseRepository.findById(exerciseId);
    if (!exercise) throw new AppError(404, "NOT_FOUND", "Ejercicio no encontrado.");

    const primaryItemId = await exerciseRepository.findPrimaryItemId(exerciseId);
    if (!primaryItemId) {
      throw new AppError(500, "INTERNAL_ERROR", "El ejercicio no tiene ítem primario configurado.");
    }

    const quality = correctnessToQuality(isCorrect, attemptsUsed);
    const srsResult = await srsService.submitReview(userId, primaryItemId, quality);

    return { isCorrect, quality, srsResult };
  },
};
