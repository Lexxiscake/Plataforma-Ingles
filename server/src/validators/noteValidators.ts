import { z } from "zod";

export const putNoteSchema = z.object({
  content: z.string().max(5000),
});
