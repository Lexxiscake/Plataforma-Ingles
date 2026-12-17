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
interface CurriculumNode { badge: string | null; label: string; mark: string; path: string; kind: "lesson" | "practice" | "homework" | "exam" }
const KIND_LABEL: Record<CurriculumNode["kind"], string> = {
  lesson: "Lección",
  practice: "Práctica",
  homework: "Tarea",
  exam: "Mini examen",
};
const CURRICULUM: { title: string; desc: string; nodes: CurriculumNode[] }[] = [
  {
    title: "Unidad 1 · Primeros pasos",
    desc: "El alfabeto y tus primeras 100 palabras.",
    nodes: [
      { badge: "alphabet_master", label: "Abecedario", mark: "Aa", path: "/alphabet", kind: "lesson" },
      { badge: "words_100", label: "Vocabulario A1", mark: "Hi", path: "/vocabulary", kind: "lesson" },
      { badge: null, label: "Práctica", mark: "✓", path: "/exercises", kind: "practice" },
      { badge: null, label: "Tarea: tu plan", mark: "⌂", path: "/daily-plan", kind: "homework" },
    ],
  },
  {
    title: "Unidad 2 · Verbos y gramática",
    desc: "Tiempos verbales y las reglas que ordenan todo.",
    nodes: [
      { badge: "verbs_50", label: "Verbos y tiempos", mark: "go", path: "/verbs", kind: "lesson" },
      { badge: "vocab_500", label: "Gramática", mark: "be", path: "/grammar", kind: "lesson" },
      { badge: null, label: "Expresiones", mark: "★", path: "/idioms", kind: "practice" },
    ],
  },
  {
    title: "Unidad 3 · Escucha, lectura y escritura",
    desc: "Oír, leer historias y escribir con corrección guiada.",
    nodes: [
      { badge: null, label: "Escuchar", mark: "▶", path: "/listening", kind: "practice" },
      { badge: null, label: "Lecturas", mark: "≡", path: "/reading", kind: "lesson" },
      { badge: null, label: "Escribir", mark: "✎", path: "/writing", kind: "homework" },
    ],
  },
  {
    title: "Unidad 4 · Ponte a prueba",
    desc: "Exámenes por nivel con nota real.",
    nodes: [
      { badge: "exam_first_pass", label: "Examen A1", mark: "A1", path: "/exams", kind: "exam" },
      { badge: "level_b2", label: "Reto oficial B2", mark: "B2", path: "/exams", kind: "exam" },
    ],
  },
];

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
  const flatNodes = CURRICULUM.flatMap((u) => u.nodes);
  const doneFlags: boolean[] = [];
  flatNodes.forEach((n, i) => {
    doneFlags[i] = n.badge
      ? earnedIds.has(n.badge)
      : (n.kind === "practice" || n.kind === "homework") && i > 0
        ? doneFlags[i - 1]
        : false;
  });
  const currentIndex = doneFlags.findIndex((d) => !d);
  const nodeDone = (n: (typeof flatNodes)[number]) => {
    const i = flatNodes.indexOf(n);
    return i >= 0 ? doneFlags[i] : false;
  };
  const isNewUser = profile !== null && profile.xpTotal === 0;

  useEffect(() => {
    document.querySelector("[data-current-node]")?.scrollIntoView({
      block: "center",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, []);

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

      {/* Ruta progresiva estilo Duolingo: serpentina de nodos por unidad */}
      <section aria-label="Tu ruta de aprendizaje" className="space-y-7">
        {CURRICULUM.map((unit) => {
          const doneCount = unit.nodes.filter((n) => nodeDone(n)).length;
          return (
            <div key={unit.title}>
              <div className="rounded-2xl bg-accent text-accent-fg px-4 py-3 shadow-card">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-sm font-semibold">{unit.title}</h2>
                  <span className="text-[11px] opacity-80 tabular-nums">{doneCount}/{unit.nodes.length}</span>
                </div>
                <p className="text-[11px] opacity-80 mt-0.5">{unit.desc}</p>
                <div className="h-1.5 mt-2 rounded-full bg-accent-fg/25 overflow-hidden">
                  <div className="h-full rounded-full bg-accent-fg transition-[width] duration-500" style={{ width: `${unit.nodes.length ? (doneCount / unit.nodes.length) * 100 : 0}%` }} />
                </div>
              </div>
              <div className="relative mt-5">
                <div aria-hidden="true" className="absolute left-1/2 top-10 bottom-10 -translate-x-1/2 border-l-2 border-dashed border-border-strong/60" />
                <div className="relative space-y-5">
                  {unit.nodes.map((node, _ni) => {
                    const globalIdx = flatNodes.indexOf(node);
                    const done = doneFlags[globalIdx];
                    const isCurrent = globalIdx === currentIndex;
                    const offsets = [0, 36, 52, 36, 0, -36, -52, -36];
                    return (
                      <div key={node.path + node.label} className="flex flex-col items-center" style={{ transform: `translateX(${offsets[globalIdx % offsets.length]}px)` }}>
                        <Link
                          to={node.path} data-current-node={isCurrent || undefined}
                          aria-label={`${node.label} (${KIND_LABEL[node.kind]})${done ? " (completado)" : isCurrent ? " (siguiente paso)" : ""}`}
                          className={`relative w-16 h-16 rounded-full flex items-center justify-center text-[22px] font-jp shadow-card transition-all active:translate-y-1 ${
                            done
                              ? "bg-success text-white border-b-[6px] border-black/25"
                              : isCurrent
                                ? "bg-accent text-accent-fg border-b-[6px] border-black/25 scale-110"
                                : "bg-bg-tertiary text-text-muted border border-border border-b-[6px]"
                          }`}
                        >
                          {isCurrent && <span aria-hidden="true" className="absolute inset-0 rounded-full bg-accent/30 animate-ping" />}
                          <span className="relative flex items-center justify-center">
                            {done ? <IconCheck size={26} /> : node.mark}
                          </span>
                        </Link>
                        <span className={`mt-1.5 text-xs ${isCurrent ? "font-bold text-accent" : done ? "text-success font-medium" : "text-text-muted"}`}>
                          {node.label}
                        </span>
                        <span className="text-[9px] uppercase tracking-[0.14em] text-text-muted">{KIND_LABEL[node.kind]}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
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
