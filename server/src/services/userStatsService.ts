// GET /user/stats, GET /user/heatmap — API.md §3, UX_SPECS_PART1.md §4 (Perfil), §16 (Estadísticas)
import { studySessionRepository } from "../repositories/studySessionRepository";

interface HeatmapDay {
  date: string;
  itemsStudied: number;
  xpEarned: number;
}

export const userStatsService = {
  async getHeatmap(userId: string, days: number) {
    const since = new Date();
    since.setDate(since.getDate() - days);
    const sessions = await studySessionRepository.findSince(userId, since);

    const byDate = new Map<string, HeatmapDay>();
    for (const s of sessions) {
      const date = String(s.sessionDate);
      const existing = byDate.get(date) ?? { date, itemsStudied: 0, xpEarned: 0 };
      existing.itemsStudied += s.itemsStudied;
      existing.xpEarned += s.xpEarned;
      byDate.set(date, existing);
    }

    return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
  },

  async getStats(userId: string, days: number) {
    const heatmap = await this.getHeatmap(userId, days);
    const totalItems = heatmap.reduce((sum, d) => sum + d.itemsStudied, 0);
    const totalXp = heatmap.reduce((sum, d) => sum + d.xpEarned, 0);
    const studyDays = heatmap.length;

    // Desglose por módulo — requiere consulta separada, se hace simple con lo disponible
    const since = new Date();
    since.setDate(since.getDate() - days);
    const sessions = await studySessionRepository.findSince(userId, since);
    const byModule: Record<string, number> = {};
    for (const s of sessions) {
      byModule[s.module] = (byModule[s.module] ?? 0) + s.itemsStudied;
    }

    return {
      studyDays,
      totalItemsStudied: totalItems,
      totalXpEarned: totalXp,
      itemsByModule: byModule,
    };
  },
};
