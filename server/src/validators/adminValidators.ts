import { z } from "zod";

export const createItemSchema = z.object({
  jlptLevel: z.string().min(1),
  module: z.string().min(1),
  type: z.string().min(1),
  content: z.record(z.unknown()),
  difficulty: z.number().int().min(1).max(5).default(1),
  slugSeed: z.string().min(1),
});

export const updateItemSchema = z.object({
  content: z.record(z.unknown()).optional(),
  difficulty: z.number().int().min(1).max(5).optional(),
});
