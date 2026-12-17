import { eq, or, sql } from "drizzle-orm";
import { db } from "../database/connection";
import { users, reviews, userFavorites, userNotes, examAttempts, achievements, dailyMissions } from "../database/schema";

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

  deleteUser(userId: string) {
    return db.delete(users).where(eq(users.id, userId));
  },

  async getExportData(userId: string) {
    const user = await this.findById(userId);
    const [reviewRows, favoriteRows, noteRows, attemptRows, achievementRows, missionRows] = await Promise.all([
      db.select().from(reviews).where(eq(reviews.userId, userId)),
      db.select().from(userFavorites).where(eq(userFavorites.userId, userId)),
      db.select().from(userNotes).where(eq(userNotes.userId, userId)),
      db.select().from(examAttempts).where(eq(examAttempts.userId, userId)),
      db.select().from(achievements).where(eq(achievements.userId, userId)),
      db.select().from(dailyMissions).where(eq(dailyMissions.userId, userId)),
    ]);
    const { passwordHash: _omit, ...safeUser } = user ?? {};
    return {
      exportedAt: new Date().toISOString(),
      profile: safeUser,
      reviews: reviewRows,
      favorites: favoriteRows,
      notes: noteRows,
      examAttempts: attemptRows,
      achievements: achievementRows,
      dailyMissions: missionRows,
    };
  },

  updatePasswordHash(userId: string, passwordHash: string) {
    return db.update(users).set({ passwordHash }).where(eq(users.id, userId));
  },
};
