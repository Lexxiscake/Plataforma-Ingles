import { eq, and } from "drizzle-orm";
import { db } from "../database/connection";
import { userFavorites } from "../database/schema";

export const favoriteRepository = {
  listForUser(userId: string) {
    return db.select().from(userFavorites).where(eq(userFavorites.userId, userId));
  },

  add(userId: string, itemId: string) {
    return db.insert(userFavorites).values({ userId, itemId }).onConflictDoNothing().returning();
  },

  remove(userId: string, itemId: string) {
    return db.delete(userFavorites).where(and(eq(userFavorites.userId, userId), eq(userFavorites.itemId, itemId)));
  },
};
