import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../services/apiClient";
import { useAuthStore } from "../store/authStore";
import { updateUserProfile } from "../services/userService";
import { IconCheck } from "../components/Icons";

interface GamificationProfile {
  level: number;
  xpTotal: number;
  streakCount: number;
  nextLevelXp: number;
  achievements?: { badgeId: string }[];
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

// Ruta guiada: el orden recomendado para un principiante (check = insignia ganada).
const ROUTE_STEPS = [
  { badge: "alphabet_master", label: "Abecedario completo", desc: "Las 26 letras con su sonido", path: "/alphabet" },
  { badge: "words_100", label: "Vocabulario A1–A2", desc: "100 palabras dominadas", path: "/vocabulary" },
  { badge: "verbs_50", label: "Verbos y tiempos", desc: "50 verbos irregulares con sus tiempos", path: "/verbs" },
  { badge: "vocab_500", label: "Gramática y expresiones", desc: "300 palabras + modismos reales", path: "/idioms" },
  { badge: "exam_first_pass", label: "Primer examen aprobado", desc: "Simulacro con 70% o más", path: "/exams" },
] as const;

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

  const earnedIds = new Set((profile?.achievements ?? []).map((a) => a.badgeId));
  const isNewUser = profile !== null && profile.xpTotal === 0;
  const firstOpenStep = ROUTE_STEPS.findIndex((s) => !earnedIds.has(s.badge));
  const [goalLevel, setGoalLevel] = useState<string>(
    () => (user?.preferences?.goalLevel as string | undefined) ?? "a1"
  );
  const setUser = useAuthStore((s) => s.setUser);

  async function saveGoal(level: string) {
    setGoalLevel(level);
    try {
      const updated = await updateUserProfile({
        preferences: { ...(user?.preferences ?? {}), goalLevel: level },
      });
      if (user) setUser({ ...user, preferences: updated.preferences });
    } catch { /* la meta local ya quedó aplicada en la UI */ }
  }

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

      {/* Onboarding mínimo: solo para quien acaba de registrarse (0 XP) */}
      {isNewUser && (
        <section className="rounded-2xl border border-accent/30 bg-accent-soft px-5 py-5 animate-enter">
          <h2 className="text-base font-medium text-text-primary mb-1">Empieza aquí</h2>
          <p className="text-sm text-text-secondary mb-4">
            No necesitas saber nada: sigue la ruta en orden y en 20 minutos al día llegarás lejos.
          </p>
          <ol className="space-y-2.5 mb-4">
            <li className="flex gap-2.5 text-sm"><span className="font-bold text-accent">1.</span><span><Link to="/alphabet" className="font-medium text-accent hover:underline">Abecedario</Link> — las 26 letras con audio, en una sesión corta.</span></li>
            <li className="flex gap-2.5 text-sm"><span className="font-bold text-accent">2.</span><span><Link to="/vocabulary" className="font-medium text-accent hover:underline">Vocabulario A1</Link> — saludos y palabras de cada día, con frases.</span></li>
            <li className="flex gap-2.5 text-sm"><span className="font-bold text-accent">3.</span><span><Link to="/tips" className="font-medium text-accent hover:underline">Tips</Link> — cómo estudiar para no olvidar (5 minutos de lectura).</span></li>
          </ol>
          <p className="text-xs font-medium text-text-secondary mb-2">Tu meta (puedes cambiarla cuando quieras en Ajustes):</p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Meta de nivel">
            {["a1", "a2", "b1", "b2"].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => void saveGoal(lvl)}
                aria-pressed={goalLevel === lvl}
                className={`px-3.5 py-2 min-h-[40px] rounded-full text-xs font-medium border transition-all active:scale-95 ${
                  goalLevel === lvl
                    ? "bg-accent text-accent-fg border-accent"
                    : "bg-surface text-text-secondary border-border hover:border-border-strong"
                }`}
              >
                {lvl.toUpperCase()}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Ruta de aprendizaje guiada */}
      <section className="bg-surface border border-border rounded-2xl shadow-card p-5">
        <h2 className="text-sm font-medium text-text-primary mb-1">Tu ruta</h2>
        <p className="text-xs text-text-muted mb-4">El orden recomendado para no perderte. La marca ✓ aparece al ganar la insignia.</p>
        <ol className="space-y-1">
          {ROUTE_STEPS.map((step, i) => {
            const done = earnedIds.has(step.badge);
            const isNext = i === firstOpenStep;
            return (
              <li key={step.path + step.label}>
                <Link
                  to={step.path}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all active:scale-[0.99] ${
                    isNext ? "bg-accent-soft border border-accent/40" : "border border-transparent hover:bg-bg-secondary"
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${
                      done ? "bg-success-soft text-success" : isNext ? "bg-accent text-accent-fg" : "bg-bg-tertiary text-text-secondary"
                    }`}
                  >
                    {done ? <IconCheck size={13} /> : i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-sm ${done ? "text-text-muted line-through" : "font-medium text-text-primary"}`}>{step.label}</span>
                    <span className="block text-xs text-text-muted truncate">{step.desc}</span>
                  </span>
                  {isNext && (
                    <span className="shrink-0 px-2 py-0.5 rounded-full bg-accent text-accent-fg text-[10px] font-bold uppercase tracking-wide">
                      Siguiente paso
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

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
