import { eq, and, sql, gte } from "drizzle-orm";
import { db } from "../database/connection";
import { studySessions } from "../database/schema";

export const studySessionRepository = {
  recordActivity(userId: string, module: string, xpEarned: number) {
    return db
      .insert(studySessions)
      .values({ userId, module, durationSeconds: 0, itemsStudied: 1, xpEarned })
      .returning()
      .then((r) => r[0]);
  },

  hasStudiedToday(userId: string) {
    return db
      .select()
      .from(studySessions)
      .where(and(eq(studySessions.userId, userId), eq(studySessions.sessionDate, sql`CURRENT_DATE`)))
      .then((r) => r.length > 0);
  },

  // Para heatmap y stats — GET /user/heatmap, GET /user/stats (API.md §3)
  findSince(userId: string, sinceDate: Date) {
    return db
      .select()
      .from(studySessions)
      .where(and(eq(studySessions.userId, userId), gte(studySessions.sessionDate, sinceDate.toISOString().slice(0, 10))));
  },
};
