import { useEffect, useState } from "react";
import { PageSkeleton } from "../../components/PageSkeleton";
import { getUserStats } from "../../services/userService";

export default function Stats() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    getUserStats("30d").then(setStats);
  }, []);

  if (!stats) return <PageSkeleton rows={4} />;

  return (
    <div>
      <h1 className="text-xl font-medium text-text-primary mb-6">Estadísticas</h1>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-bg-tertiary rounded-lg p-4">
          <p className="text-xs text-text-muted uppercase mb-1">Días de estudio</p>
          <p className="text-2xl font-medium text-text-primary">{stats.studyDays}</p>
        </div>
        <div className="bg-bg-tertiary rounded-lg p-4">
          <p className="text-xs text-text-muted uppercase mb-1">Ítems estudiados</p>
          <p className="text-2xl font-medium text-text-primary">{stats.totalItemsStudied}</p>
        </div>
        <div className="bg-bg-tertiary rounded-lg p-4">
          <p className="text-xs text-text-muted uppercase mb-1">XP ganado</p>
          <p className="text-2xl font-medium text-text-primary">{stats.totalXpEarned}</p>
        </div>
      </div>

      <div className="bg-surface border border-border rounded-lg p-4">
        <p className="text-sm font-medium text-text-primary mb-2">Por módulo</p>
        {Object.entries(stats.itemsByModule).map(([mod, count]: [string, any]) => (
          <div key={mod} className="flex justify-between text-sm py-1">
            <span className="text-text-secondary capitalize">{mod}</span>
            <span className="text-text-primary">{count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
