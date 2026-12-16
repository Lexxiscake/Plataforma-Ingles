import { eq, and, sql } from "drizzle-orm";
import { db } from "../database/connection";
import { dailyMissions } from "../database/schema";

export const dailyMissionRepository = {
  findForToday(userId: string) {
    return db
      .select()
      .from(dailyMissions)
      .where(and(eq(dailyMissions.userId, userId), eq(dailyMissions.missionDate, sql`CURRENT_DATE`)));
  },

  create(data: { userId: string; missionType: string; target: number }) {
    return db.insert(dailyMissions).values(data).onConflictDoNothing().returning();
  },

  incrementProgress(id: string, amount: number) {
    return db
      .update(dailyMissions)
      .set({ progress: sql`${dailyMissions.progress} + ${amount}` })
      .where(eq(dailyMissions.id, id))
      .returning();
  },

  markCompleted(id: string) {
    return db.update(dailyMissions).set({ completed: true }).where(eq(dailyMissions.id, id));
  },
};
