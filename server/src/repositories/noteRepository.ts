import { eq, and } from "drizzle-orm";
import { db } from "../database/connection";
import { userNotes } from "../database/schema";

export const noteRepository = {
  findForItem(userId: string, itemId: string) {
    return db
      .select()
      .from(userNotes)
      .where(and(eq(userNotes.userId, userId), eq(userNotes.itemId, itemId)))
      .then((r) => r[0] ?? null);
  },

  async upsert(userId: string, itemId: string, content: string) {
    const existing = await this.findForItem(userId, itemId);
    if (existing) {
      return db.update(userNotes).set({ content }).where(eq(userNotes.id, existing.id)).returning().then((r) => r[0]);
    }
    return db.insert(userNotes).values({ userId, itemId, content }).returning().then((r) => r[0]);
  },
};
