import { eq, or, sql } from "drizzle-orm";
import { db } from "../database/connection";
import { users } from "../database/schema";

export const userRepository = {
  findByEmail(email: string) {
    return db.select().from(users).where(eq(users.email, email)).then((r) => r[0] ?? null);
  },

  findByEmailOrUsername(email: string, username: string) {
    return db
      .select()
      .from(users)
      .where(or(eq(users.email, email), eq(users.username, username)))
      .then((r) => r[0] ?? null);
  },

  findById(id: string) {
    return db.select().from(users).where(eq(users.id, id)).then((r) => r[0] ?? null);
  },

  create(data: { email: string; username: string; passwordHash: string }) {
    return db.insert(users).values(data).returning().then((r) => r[0]);
  },

  addXpAndSetLevel(userId: string, xpDelta: number, newLevel: number) {
    return db
      .update(users)
      .set({ xpTotal: sql`${users.xpTotal} + ${xpDelta}`, level: newLevel })
      .where(eq(users.id, userId))
      .returning()
      .then((r) => r[0]);
  },

  updateStreak(userId: string, newStreak: number) {
    return db
      .update(users)
      .set({ streakCount: newStreak, lastStudyDate: sql`CURRENT_DATE` })
      .where(eq(users.id, userId))
      .returning()
      .then((r) => r[0]);
  },

  updateProfile(userId: string, data: { username?: string; preferences?: Record<string, unknown> }) {
    const patch: Record<string, unknown> = {};
    if (data.username !== undefined) patch.username = data.username;
    if (data.preferences !== undefined) patch.preferences = data.preferences;
    return db.update(users).set(patch).where(eq(users.id, userId)).returning().then((r) => r[0]);
  },

  updatePasswordHash(userId: string, passwordHash: string) {
    return db.update(users).set({ passwordHash }).where(eq(users.id, userId));
  },
};
