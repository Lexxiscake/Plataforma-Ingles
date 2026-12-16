import { z } from "zod";

export const saveAnswerSchema = z.object({
  questionId: z.string().min(1),
  answer: z.unknown(),
});
