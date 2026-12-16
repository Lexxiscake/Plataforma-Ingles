import { eq, and, sql } from "drizzle-orm";
import { db } from "../database/connection";
import { dailyPlans } from "../database/schema";

export const dailyPlanRepository = {
  // Ahora un plan es único por (usuario, día, nivel) — permite estudiar varios
  // niveles JLPT en paralelo el mismo día, consistente con ARCHITECTURE.md §10.
  findForToday(userId: string, level: string) {
    return db
      .select()
      .from(dailyPlans)
      .where(and(eq(dailyPlans.userId, userId), eq(dailyPlans.planDate, sql`CURRENT_DATE`), eq(dailyPlans.level, level)))
      .then((r) => r[0] ?? null);
  },

  findById(id: string) {
    return db.select().from(dailyPlans).where(eq(dailyPlans.id, id)).then((r) => r[0] ?? null);
  },

  create(data: { userId: string; level: string; sections: unknown; quizItems: unknown }) {
    return db.insert(dailyPlans).values(data).onConflictDoNothing().returning().then((r) => r[0]);
  },

  markResult(id: string, score: number, completed: boolean) {
    return db.update(dailyPlans).set({ score, completed }).where(eq(dailyPlans.id, id)).returning().then((r) => r[0]);
  },
};
