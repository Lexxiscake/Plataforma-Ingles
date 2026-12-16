import { z } from "zod";

export const submitExerciseSchema = z.object({
  isCorrect: z.boolean(),
  attemptsUsed: z.number().int().min(1).optional(),
});
