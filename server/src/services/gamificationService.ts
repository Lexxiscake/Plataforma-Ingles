// Motor de gamificación — GAMIFICATION.md. Solo lectura/agregación de estado;
// nunca invocable de forma aislada desde HTTP para otorgar XP (§1, API.md §8).
import { eq, and, gt, isNotNull, sql } from "drizzle-orm";
import { db } from "../database/connection";
import { reviews, items, examAttempts } from "../database/schema";
import { xpRuleRepository } from "../repositories/xpRuleRepository";
import { achievementRepository } from "../repositories/achievementRepository";
import { dailyMissionRepository } from "../repositories/dailyMissionRepository";
import { studySessionRepository } from "../repositories/studySessionRepository";
import { userRepository } from "../repositories/userRepository";

// Fórmula de nivel — GAMIFICATION.md §3: xp_para_nivel(n) = 50n + 10n²
function xpForLevel(n: number): number {
  return 50 * n + 10 * n * n;
}

export function calculateLevel(xpTotal: number): number {
  let level = 1;
  while (xpForLevel(level + 1) <= xpTotal) {
    level += 1;
  }
  return level;
}

const MISSION_CATALOG: { type: string; target: number }[] = [
  { type: "review_count", target: 10 },
  { type: "xp_earned", target: 50 },
  { type: "new_items", target: 5 },
  { type: "module_time", target: 15 },
  { type: "accuracy", target: 10 },
];

// Insignias por hitos reales (evaluadas tras cada XP): los criterios coinciden
// con el catálogo visible en el Perfil — nada de insignias imposibles.
const STREAK_BADGES: { streak: number; badgeId: string }[] = [
  { streak: 7, badgeId: "streak_7" },
  { streak: 30, badgeId: "streak_30" },
  { streak: 100, badgeId: "streak_100" },
];

export const gamificationService = {
  calculateLevel,

  // Otorga XP por una acción real ya ocurrida (revisión SRS, ejercicio, examen).
  // Nunca expuesto como endpoint HTTP directo — se invoca desde el service dueño
  // del evento (srsService, exerciseService, examService).
  async applyXP(userId: string, actionCode: string) {
    const rule = await xpRuleRepository.findByActionCode(actionCode);
    if (!rule) return null; // acción sin regla de XP configurada — no rompe el flujo

    const user = await userRepository.findById(userId);
    if (!user) return null;

    const newXpTotal = user.xpTotal + rule.xpValue;
    const newLevel = calculateLevel(newXpTotal);
    const updated = await userRepository.addXpAndSetLevel(userId, rule.xpValue, newLevel);

    try {
      await gamificationService.checkAchievements(userId);
    } catch {
      // Las insignias nunca deben romper el flujo de XP/repaso
    }

    return { xpAwarded: rule.xpValue, xpTotal: updated.xpTotal, level: updated.level };
  },

  // Racha — GAMIFICATION.md §6
  async updateStreakIfNeeded(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) return null;

    const alreadyStudiedToday = await studySessionRepository.hasStudiedToday(userId);
    if (alreadyStudiedToday) return user; // ya contabilizado hoy, no duplicar

    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const lastStudy = user.lastStudyDate ? new Date(user.lastStudyDate) : null;
    const wasYesterday =
      lastStudy && lastStudy.toISOString().slice(0, 10) === yesterday.toISOString().slice(0, 10);

    const newStreak = wasYesterday ? user.streakCount + 1 : 1;
    const updated = await userRepository.updateStreak(userId, newStreak);

    for (const { streak, badgeId } of STREAK_BADGES) {
      if (updated.streakCount === streak) {
        await achievementRepository.grant(userId, badgeId);
      }
    }

    return updated;
  },

  // Insignias por hitos: se evalúan tras cada acción con XP y se otorgan una sola vez.
  async checkAchievements(userId: string) {
    const owned = new Set((await achievementRepository.listForUser(userId)).map((a) => a.badgeId));
    const grant = async (badgeId: string, ok: boolean) => {
      if (ok && !owned.has(badgeId)) await achievementRepository.grant(userId, badgeId);
    };

    const countMastered = async (module?: string, level?: string) => {
      const conds = [eq(reviews.userId, userId), gt(reviews.correctCount, 0)];
      if (module) conds.push(eq(items.module, module));
      if (level) conds.push(eq(items.jlptLevel, level));
      const rows = await db
        .select({ n: sql<number>`count(distinct ${reviews.itemId})::int` })
        .from(reviews)
        .innerJoin(items, eq(reviews.itemId, items.id))
        .where(and(...conds));
      return rows[0]?.n ?? 0;
    };

    await grant("first_lesson", (await countMastered()) >= 1);
    await grant("alphabet_master", (await countMastered("alphabet")) >= 26);
    await grant("words_100", (await countMastered("vocabulary")) >= 100);
    await grant("verbs_50", (await countMastered("verb")) >= 50);
    await grant("vocab_500", (await countMastered("vocabulary")) >= 300);
    await grant("level_b2", (await countMastered("vocabulary", "b2")) >= 20);

    const attempts = await db
      .select({ score: examAttempts.score })
      .from(examAttempts)
      .where(and(eq(examAttempts.userId, userId), isNotNull(examAttempts.submittedAt)));
    await grant("exam_first_pass", attempts.some((a) => (a.score ?? 0) >= 70));
    await grant("exam_perfect", attempts.some((a) => a.score === 100));
  },

  // Misiones diarias — generación on-demand idempotente, DATABASE_ADDENDUM_v1.1.md §6
  async getTodayMissions(userId: string) {
    const existing = await dailyMissionRepository.findForToday(userId);
    if (existing.length > 0) return existing;

    const shuffled = [...MISSION_CATALOG].sort(() => Math.random() - 0.5).slice(0, 3);
    for (const m of shuffled) {
      await dailyMissionRepository.create({ userId, missionType: m.type, target: m.target });
    }
    return dailyMissionRepository.findForToday(userId);
  },

  async getProfile(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) return null;
    const badges = await achievementRepository.listForUser(userId);
    return {
      level: user.level,
      xpTotal: user.xpTotal,
      streakCount: user.streakCount,
      nextLevelXp: xpForLevel(user.level + 1),
      achievements: badges,
    };
  },
};
