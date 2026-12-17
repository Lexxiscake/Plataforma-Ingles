import { ReactNode, useEffect, useState } from "react";
import { StudyFlipCard } from "./StudyFlipCard";
import { ItemStudyExtras } from "./ItemStudyExtras";
import { IconCheck, IconChevronLeft } from "./Icons";
import { submitReview } from "../services/reviewService";

export interface LessonEntry {
  id: string;
  front: string;
  audioText?: string;
  romaji?: string | null;
  meaning?: string | null;
  extra?: string | null;
}

// Sesión de estudio continua (estilo Anki/Duolingo): tarjeta con flip, barra de
// progreso, calificación inmediata (que alimenta el SRS y suma XP en el servidor)
// y pantalla de cierre con resumen. Cada módulo la alimenta con sus ítems.
export function LessonPlayer({
  title,
  entries,
  startIndex = 0,
  onExit,
  renderDetails,
}: {
  title: string;
  entries: LessonEntry[];
  startIndex?: number;
  onExit: () => void;
  renderDetails?: (entry: LessonEntry) => ReactNode;
}) {
  const [index, setIndex] = useState(startIndex);
  const [revealed, setRevealed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [finished, setFinished] = useState(false);
  const [stats, setStats] = useState({ again: 0, hard: 0, easy: 0 });
  const [failed, setFailed] = useState<LessonEntry[]>([]);
  const [retryEntries, setRetryEntries] = useState<LessonEntry[] | null>(null);
  const activeEntries = retryEntries ?? entries;

  useEffect(() => {
    setIndex(startIndex);
    setRevealed(false);
    setFinished(false);
    setStats({ again: 0, hard: 0, easy: 0 });
    setFailed([]);
    setRetryEntries(null);
  }, [startIndex, entries]);

  if (activeEntries.length === 0) {
    return (
      <div className="max-w-[520px] mx-auto text-center py-10">
        <p className="text-sm text-text-secondary mb-4">No hay ítems para estudiar con este filtro.</p>
        <button
          type="button"
          onClick={onExit}
          className="px-4 py-2 bg-accent hover:bg-accent-hover text-accent-fg rounded-md text-sm font-medium transition-colors"
        >
          Volver
        </button>
      </div>
    );
  }

  const total = activeEntries.length;
  const clamped = Math.min(index, total - 1);
  const current = activeEntries[clamped];
  const done = finished ? total : clamped;
  const pct = Math.round((done / total) * 100);

  async function handleRate(quality: number) {
    if (busy || finished) return;
    setBusy(true);
    try {
      await submitReview(current.id, quality);
      setStats((s) => ({
        again: s.again + (quality === 0 ? 1 : 0),
        hard: s.hard + (quality === 3 ? 1 : 0),
        easy: s.easy + (quality === 5 ? 1 : 0),
      }));
      if (quality === 0) {
        setFailed((prev) => (prev.some((f) => f.id === current.id) ? prev : [...prev, current]));
      }
      setRevealed(false);
      if (clamped + 1 >= total) {
        setFinished(true);
      } else {
        setIndex(clamped + 1);
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      }
    } finally {
      setBusy(false);
    }
  }

  function restart() {
    setStats({ again: 0, hard: 0, easy: 0 });
    setFailed([]);
    setRetryEntries(null);
    setIndex(startIndex);
    setRevealed(false);
    setFinished(false);
  }

  function retryFailed() {
    if (failed.length === 0) return;
    setRetryEntries(failed);
    setFailed([]);
    setStats({ again: 0, hard: 0, easy: 0 });
    setIndex(0);
    setRevealed(false);
    setFinished(false);
  }

  return (
    <div className="max-w-[540px] mx-auto">
      <div className="flex items-center justify-between mb-2">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary transition-colors py-1"
        >
          <IconChevronLeft size={16} />
          Salir de la sesión
        </button>
        <span className="text-xs font-medium text-text-secondary">{title}</span>
        <span className="text-xs text-text-muted tabular-nums">
          {Math.min(done + (finished ? 0 : 1), total)} / {total}
        </span>
      </div>

      <div
        className="h-2 w-full bg-bg-tertiary rounded-full overflow-hidden mb-5"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progreso de la sesión"
      >
        <div
          className="h-full bg-accent rounded-full transition-[width] duration-300 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>

      {finished ? (
        <div className="bg-surface border border-border rounded-2xl shadow-card p-8 text-center animate-enter">
          <div className="relative flex justify-center mb-4">
            <span aria-hidden="true" className="absolute w-14 h-14 rounded-full bg-success/30 animate-ping" />
            <span aria-hidden="true" className="absolute w-14 h-14 rounded-full bg-success/20 animate-ping" style={{ animationDelay: "0.35s" }} />
            <div className="relative w-14 h-14 rounded-full bg-success-soft text-success flex items-center justify-center animate-pop">
              <IconCheck size={26} />
            </div>
          </div>
          <h2 className="text-xl font-medium text-text-primary mb-1">¡Sesión completada!</h2>
          <p className="text-sm text-text-secondary mb-5">
            Cada calificación alimenta tu repaso espaciado y suma XP. Vuelve mañana para mantener la racha.
          </p>
          <div className="flex justify-center gap-2 mb-6">
            <span className="px-3 py-1.5 rounded-full bg-success-soft text-success text-xs font-medium tabular-nums">
              Fácil · {stats.easy}
            </span>
            <span className="px-3 py-1.5 rounded-full bg-warning-soft text-warning text-xs font-medium tabular-nums">
              Difícil · {stats.hard}
            </span>
            <span className="px-3 py-1.5 rounded-full bg-danger-soft text-danger text-xs font-medium tabular-nums">
              A repasar · {stats.again}
            </span>
          </div>
          {failed.length > 0 && (
            <div className="mb-6 text-left rounded-xl border border-border bg-bg-secondary px-4 py-3">
              <p className="text-xs font-medium text-text-secondary mb-2">
                Te costaron ({failed.length}): {failed.map((f) => f.front).join(" · ")}
              </p>
              <button
                type="button"
                onClick={retryFailed}
                className="w-full py-2 rounded-lg bg-danger-soft text-danger text-sm font-medium transition-all active:scale-[0.98]"
              >
                Repasar solo estos {failed.length}
              </button>
            </div>
          )}
          <div className="flex flex-col sm:flex-row justify-center gap-2">
            <button
              type="button"
              onClick={restart}
              className="px-4 py-2.5 bg-accent hover:bg-accent-hover text-accent-fg rounded-md text-sm font-medium transition-all active:scale-[0.98]"
            >
              Estudiar de nuevo
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-4 py-2.5 bg-bg-secondary border border-border hover:border-border-strong rounded-md text-sm text-text-primary transition-all active:scale-[0.98]"
            >
              Volver al listado
            </button>
          </div>
        </div>
      ) : (
        <div key={current.id} className="animate-enter">
          {renderDetails?.(current)}
          <StudyFlipCard
            front={current.front}
            audioText={current.audioText ?? current.front}
            romaji={current.romaji}
            meaning={current.meaning}
            extra={current.extra}
            revealed={revealed}
            onReveal={() => setRevealed(true)}
            onRate={handleRate}
            busy={busy}
          />
          <ItemStudyExtras itemId={current.id} />
        </div>
      )}
    </div>
  );
}
