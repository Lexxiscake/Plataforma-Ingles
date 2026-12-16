import { eq, and } from "drizzle-orm";
import { db } from "../database/connection";
import { achievements } from "../database/schema";

export const achievementRepository = {
  listForUser(userId: string) {
    return db.select().from(achievements).where(eq(achievements.userId, userId));
  },

  hasAchievement(userId: string, badgeId: string) {
    return db
      .select()
      .from(achievements)
      .where(and(eq(achievements.userId, userId), eq(achievements.badgeId, badgeId)))
      .then((r) => r.length > 0);
  },

  grant(userId: string, badgeId: string) {
    return db.insert(achievements).values({ userId, badgeId }).onConflictDoNothing().returning();
  },
};
