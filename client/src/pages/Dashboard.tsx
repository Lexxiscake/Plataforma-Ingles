import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../services/apiClient";
import { useAuthStore } from "../store/authStore";

interface GamificationProfile {
  level: number;
  xpTotal: number;
  streakCount: number;
  nextLevelXp: number;
}

interface Mission {
  id: string;
  missionType: string;
  target: number;
  progress: number;
  completed: boolean;
}

const MISSION_LABEL: Record<string, string> = {
  review_count: "Repasos completados",
  xp_earned: "XP ganado hoy",
  new_items: "Ítems nuevos",
  module_time: "Minutos de práctica",
  accuracy: "Respuestas correctas",
};

const QUICK_MODULES = [
  { path: "/alphabet", mark: "Aa", name: "Abecedario" },
  { path: "/vocabulary", mark: "Hi", name: "Vocabulario" },
  { path: "/verbs", mark: "go", name: "Verbos y tiempos" },
  { path: "/grammar", mark: "be", name: "Gramática" },
  { path: "/idioms", mark: "★", name: "Expresiones" },
  { path: "/tips", mark: "Tip", name: "Tips clave" },
  { path: "/exercises", mark: "✓", name: "Ejercicios" },
  { path: "/exams", mark: "A1", name: "Exámenes" },
];

export default function Dashboard() {
  const user = useAuthStore((s) => s.user);
  const [profile, setProfile] = useState<GamificationProfile | null>(null);
  const [pendingCount, setPendingCount] = useState<number | null>(null);
  const [missions, setMissions] = useState<Mission[]>([]);

  useEffect(() => {
    apiFetch("/gamification/profile").then((r) => r.json()).then(setProfile).catch(() => {});
    apiFetch("/review/pending/count").then((r) => r.json()).then((d) => setPendingCount(d.count)).catch(() => {});
    apiFetch("/gamification/missions/today").then((r) => r.json()).then((d) => setMissions(d.data ?? [])).catch(() => {});
  }, []);

  // Espejo de xpForLevel(n)=50n+10n² del servidor: el nivel 1 empieza en 0 XP
  // (sin esto la barra marcaba 0 con 45/140 XP).
  const currentFloorXp = profile
    ? profile.level <= 1
      ? 0
      : 50 * profile.level + 10 * profile.level * profile.level
    : 0;
  const levelSpan = profile ? Math.max(1, profile.nextLevelXp - currentFloorXp) : 1;
  const xpProgress = profile
    ? Math.min(100, Math.max(0, Math.round(((profile.xpTotal - currentFloorXp) / levelSpan) * 100)))
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-medium text-text-primary">
            Hola{user?.username ? `, ${user.username}` : ""}
          </h1>
          <p className="text-sm text-text-secondary mt-0.5">
            {pendingCount === null
              ? "Cargando tu sesión..."
              : pendingCount > 0
                ? `Tienes ${pendingCount} ${pendingCount === 1 ? "repaso pendiente" : "repasos pendientes"}.`
                : "Tus repasos están al día."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {pendingCount !== null && pendingCount > 0 && (
            <Link
              to="/review"
              className="px-4 py-2 bg-accent hover:bg-accent-hover text-accent-fg rounded-md text-sm font-medium transition-colors"
            >
              Repasar ({pendingCount})
            </Link>
          )}
          <Link
            to="/daily-plan"
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              pendingCount === 0
                ? "bg-accent hover:bg-accent-hover text-accent-fg"
                : "bg-surface border border-border hover:border-border-strong text-text-primary"
            }`}
          >
            Plan de hoy
          </Link>
        </div>
      </div>

      {/* Siguiente paso: el gancho diario (repaso pendiente = racha en juego) */}
      {pendingCount !== null && pendingCount > 0 && (
        <Link
          to="/review"
          className="group flex items-center justify-between gap-4 rounded-2xl border border-accent/30 bg-accent-soft px-5 py-4 transition-all duration-200 hover:border-accent/50 active:scale-[0.99]"
        >
          <div>
            <p className="text-sm font-medium text-text-primary">
              {pendingCount} {pendingCount === 1 ? "repaso" : "repasos"} esperándote
            </p>
            <p className="text-xs text-text-secondary mt-0.5">
              Unos minutos hoy mantienen viva tu racha y fijan lo aprendido.
            </p>
          </div>
          <span className="shrink-0 px-4 py-2 rounded-lg bg-accent group-hover:bg-accent-hover text-accent-fg text-sm font-medium transition-all group-active:scale-95">
            Repasar ahora
          </span>
        </Link>
      )}

      {/* Progreso de nivel y racha */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-surface border border-border rounded-xl p-4 shadow-card sm:col-span-2">
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-sm font-medium text-text-primary">
              Nivel {profile?.level ?? "—"}
            </span>
            <span className="text-xs text-text-muted tabular-nums">
              {profile ? `${profile.xpTotal} / ${profile.nextLevelXp} XP` : "—"}
            </span>
          </div>
          <div className="h-2 w-full bg-bg-tertiary rounded-full overflow-hidden">
            <div
              className="h-full bg-accent rounded-full transition-all duration-500 ease-out"
              style={{ width: `${xpProgress}%` }}
            />
          </div>
        </div>

        <div className="bg-surface border border-border rounded-xl p-4 shadow-card flex items-center justify-between">
          <div>
            <p className="text-xs text-text-muted">Racha</p>
            <p className="text-xl font-medium text-text-primary mt-0.5 tabular-nums">
              {profile ? `${profile.streakCount} ${profile.streakCount === 1 ? "día" : "días"}` : "—"}
            </p>
          </div>
          <Link to="/stats" className="text-xs text-accent hover:underline">
            Ver actividad
          </Link>
        </div>
      </div>

      {/* Misiones del día */}
      {missions.length > 0 && (
        <div className="bg-surface border border-border rounded-xl p-4 shadow-card">
          <h2 className="text-sm font-medium text-text-primary mb-3">Objetivos de hoy</h2>
          <div className="space-y-3">
            {missions.map((m) => {
              const pct = Math.min(100, Math.round((m.progress / Math.max(1, m.target)) * 100));
              return (
                <div key={m.id}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-text-secondary">{MISSION_LABEL[m.missionType] ?? m.missionType}</span>
                    <span className={`tabular-nums ${m.completed ? "text-success font-medium" : "text-text-muted"}`}>
                      {m.progress}/{m.target}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-bg-tertiary rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${m.completed ? "bg-success" : "bg-accent"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Accesos directos a módulos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 stagger-children">
        {QUICK_MODULES.map((mod) => (
          <Link
            key={mod.path}
            to={mod.path}
            className="bg-surface border border-border hover:border-border-strong rounded-xl p-4 shadow-card flex items-center gap-3 transition-all hover:-translate-y-0.5"
          >
            <span className="w-9 h-9 rounded-lg bg-bg-secondary flex items-center justify-center font-jp text-lg text-text-primary">
              {mod.mark}
            </span>
            <span className="text-sm font-medium text-text-primary">{mod.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
