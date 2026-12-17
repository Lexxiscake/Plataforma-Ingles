// Comprensión auditiva: escucha la frase (sin verla), elige el significado,
// escríbela por dictado y califícala al SRS. El audio es la voz del navegador (en-US).
import { useEffect, useMemo, useState } from "react";
import { PageSkeleton } from "../components/PageSkeleton";
import { ModuleHeader, LevelPills } from "../components/ModuleHeader";
import { AudioButton, speakJapanese, speakSlow, SlowButton } from "../components/AudioButton";
import { IconCheck } from "../components/Icons";
import { listByModule, ContentItem } from "../services/contentService";
import { submitReview } from "../services/reviewService";
import { EmptyState } from "../components/EmptyState";

const LEVELS = ["all", "a1", "a2", "b1", "b2", "c1"] as const;

function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9' ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export default function Listening() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [level, setLevel] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"listen" | "choice" | "dictation" | "done">("listen");
  const [picked, setPicked] = useState<string | null>(null);
  const [dictation, setDictation] = useState("");
  const [dictationChecked, setDictationChecked] = useState<boolean | null>(null);
  const [plays, setPlays] = useState(0);
  const [busy, setBusy] = useState(false);
  const [score, setScore] = useState({ perfect: 0, ok: 0, retry: 0 });

  useEffect(() => {
    setLoading(true);
    setIndex(0);
    setPhase("listen");
    setScore({ perfect: 0, ok: 0, retry: 0 });
    listByModule("listening", level === "all" ? undefined : level)
      .then((data) => {
        setItems(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [level]);

  const current = items[index] ?? null;
  const options = useMemo(() => {
    if (!current) return [];
    const correct = String(current.content.meaning ?? "");
    const pool = items.map((i) => String(i.content.meaning ?? "")).filter((m) => m && m !== correct);
    const distractors = [1, 2, 3].map((k) => pool[(index + k * 5) % pool.length]).filter(Boolean);
    const all = [correct, ...distractors].slice(0, 4);
    const pos = all.length > 1 ? (index % all.length) : 0;
    return [...all.slice(1, pos + 1), correct, ...all.slice(pos + 1)];
  }, [current, items, index]);

  if (loading) return <PageSkeleton rows={4} />;

  if (!current) {
    return (
      <div className="max-w-[480px] mx-auto mt-8">
        <EmptyState
          title="Sesión de escucha completada"
          description="Muy bien: escuchar sin leer entrena el oído real. Vuelve mañana para mantener tu racha."
          action={
            <button
              type="button"
              onClick={() => { setIndex(0); setPhase("listen"); setScore({ perfect: 0, ok: 0, retry: 0 }); }}
              className="px-4 py-2 bg-accent hover:bg-accent-hover text-accent-fg rounded-md text-sm font-medium transition-colors"
            >
              Escuchar otra ronda
            </button>
          }
        />
      </div>
    );
  }

  const c = current.content;
  const dialogue: any[] | null = Array.isArray(c.dialogue) ? c.dialogue : null;
  const pct = items.length ? Math.round((index / items.length) * 100) : 0;

  function play() {
    speakJapanese(String(c.audioText ?? c.transcript ?? ""));
    setPlays((p) => p + 1);
  }

  async function finish(quality: 0 | 3 | 5) {
    if (busy) return;
    setBusy(true);
    try {
      await submitReview(current!.id, quality);
      setScore((s) => ({
        perfect: s.perfect + (quality === 5 ? 1 : 0),
        ok: s.ok + (quality === 3 ? 1 : 0),
        retry: s.retry + (quality === 0 ? 1 : 0),
      }));
      setPicked(null);
      setDictation("");
      setDictationChecked(null);
      setPlays(0);
      setPhase("listen");
      setIndex((i) => i + 1);
    } finally {
      setBusy(false);
    }
  }

  function checkDictation() {
    const ok = normalize(dictation) === normalize(String(c.transcript ?? ""));
    setDictationChecked(ok);
  }

  return (
    <div className="max-w-[560px] mx-auto">
      <ModuleHeader
        jpMark="▶"
        eyebrow="Comprensión auditiva · A1–C1"
        title="Escuchar y entender"
        description="Escucha la frase sin verla, elige su significado y escríbela por dictado. Así se entrena el oído de verdad: sonido → significado → escritura."
      >
        <LevelPills levels={LEVELS} value={level} onChange={setLevel} ariaLabel="Nivel MCER" />
        <p className="text-xs text-text-muted mt-3 tabular-nums">
          {items.length} frases · Frase {index + 1} de {items.length}
        </p>
      </ModuleHeader>

      <div className="h-2 w-full bg-bg-tertiary rounded-full overflow-hidden mb-5" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full bg-accent rounded-full transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>

      <div className="bg-surface border border-border rounded-2xl shadow-card p-6 text-center animate-enter" key={current.id}>
        <button
          type="button"
          onClick={play}
          aria-label="Reproducir audio"
          className="mx-auto w-20 h-20 rounded-full bg-accent hover:bg-accent-hover text-accent-fg flex items-center justify-center text-2xl transition-all active:scale-95 shadow-card mb-3"
        >
          ▶
        </button>
        <p className="text-xs text-text-muted mb-2 tabular-nums">Reproducciones: {plays}</p>
        <button
          type="button"
          onClick={() => speakSlow(String(c.audioText ?? c.transcript ?? ""))}
          className="mb-5 px-3 py-1.5 rounded-full border border-border text-xs font-medium text-text-secondary hover:border-border-strong hover:text-text-primary transition-all active:scale-95"
        >
          Escuchar lento
        </button>

        {dialogue && (
          <div className="text-left space-y-3 animate-enter">
            <p className="text-sm font-medium text-text-primary">Escucha el diálogo línea a línea y responde:</p>
            {dialogue.map((line: any, i: number) => (
              <div key={i} className="flex items-start justify-between gap-2 rounded-lg border border-border bg-bg-secondary px-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-accent">{line.speaker}</p>
                  <p className="text-sm text-text-primary leading-snug">{line.text}</p>
                  <p className="text-xs text-text-muted">{line.translation}</p>
                </div>
                <span className="flex shrink-0 items-center gap-1">
                  <SlowButton text={line.text} />
                  <AudioButton text={line.text} />
                </span>
              </div>
            ))}
            <p className="text-sm font-medium text-text-primary pt-1">{String(c.question ?? "")}</p>
            <div className="space-y-1.5">
              {(c.options as string[]).map((opt: string, oi: number) => {
                const isCorrect = oi === Number(c.correctIndex ?? -1);
                const wasPicked = picked === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => setPicked(opt)}
                    className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-left transition-all ${
                      picked === null
                        ? "border-border hover:border-border-strong hover:bg-bg-secondary"
                        : isCorrect
                          ? "border-success bg-success-soft text-success font-medium"
                          : wasPicked
                            ? "border-danger bg-danger-soft text-danger"
                            : "border-border text-text-muted"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {picked !== null && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void finish(picked === (c.options as string[])[Number(c.correctIndex ?? -1)] ? 5 : 0)}
                className="w-full py-2.5 bg-accent hover:bg-accent-hover text-accent-fg rounded-lg text-sm font-medium transition-all active:scale-[0.98] disabled:opacity-50"
              >
                {busy ? "Guardando…" : "Terminar y registrar"}
              </button>
            )}
          </div>
        )}

        {!dialogue && phase === "listen" && (
          <button
            type="button"
            onClick={() => setPhase("choice")}
            className="w-full py-2.5 bg-accent hover:bg-accent-hover text-accent-fg rounded-lg text-sm font-medium transition-all active:scale-[0.98]"
          >
            Ya la escuché — ¿qué significa?
          </button>
        )}

        {!dialogue && phase === "choice" && (
          <div className="space-y-2 text-left animate-enter">
            <p className="text-sm font-medium text-text-primary mb-1">¿Qué significa la palabra clave de la frase?</p>
            {options.map((opt) => {
              const isCorrect = opt === String(c.meaning ?? "");
              const wasPicked = picked === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => setPicked(opt)}
                  className={`w-full px-4 py-3 rounded-lg border text-sm text-left transition-all ${
                    picked === null
                      ? "border-border hover:border-border-strong hover:bg-bg-secondary"
                      : isCorrect
                        ? "border-success bg-success-soft text-success font-medium"
                        : wasPicked
                          ? "border-danger bg-danger-soft text-danger"
                          : "border-border text-text-muted"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
            {picked !== null && (
              <button
                type="button"
                onClick={() => setPhase("dictation")}
                className="w-full mt-2 py-2.5 bg-accent hover:bg-accent-hover text-accent-fg rounded-lg text-sm font-medium transition-all active:scale-[0.98]"
              >
                Siguiente: dictado
              </button>
            )}
          </div>
        )}

        {!dialogue && phase === "dictation" && (
          <div className="text-left animate-enter">
            <p className="text-sm font-medium text-text-primary mb-2">Escribe exactamente lo que escuchaste:</p>
            <textarea
              value={dictation}
              onChange={(e) => { setDictation(e.target.value); setDictationChecked(null); }}
              rows={2}
              placeholder="Escribe la frase…"
              aria-label="Dictado"
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-accent transition-colors resize-none"
            />
            {dictationChecked === true && (
              <p className="mt-2 text-sm text-success bg-success-soft rounded-lg px-3 py-2 flex items-center gap-2">
                <IconCheck size={15} /> ¡Perfecto! Escrito tal cual.
              </p>
            )}
            {dictationChecked === false && (
              <p className="mt-2 text-sm text-danger bg-danger-soft rounded-lg px-3 py-2">
                Casi. Escucha de nuevo y compara: <span className="font-medium">“{String(c.transcript ?? "")}”</span>
              </p>
            )}
            <div className="flex gap-2 mt-3">
              <button
                type="button"
                onClick={checkDictation}
                disabled={!dictation.trim()}
                className="flex-1 py-2.5 bg-accent hover:bg-accent-hover text-accent-fg rounded-lg text-sm font-medium transition-all active:scale-[0.98] disabled:opacity-50"
              >
                Comprobar
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  const choiceOk = picked === String(c.meaning ?? "");
                  void finish(dictationChecked && choiceOk ? 5 : choiceOk || dictationChecked ? 3 : 0);
                }}
                className="flex-1 py-2.5 border border-border hover:border-border-strong rounded-lg text-sm text-text-secondary transition-all active:scale-[0.98] disabled:opacity-50"
              >
                {busy ? "Guardando…" : "Terminar frase"}
              </button>
            </div>
            <p className="text-[11px] text-text-muted mt-3">
              Traducción (si la necesitas): {String(c.translation ?? "")}
            </p>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-text-muted mt-4 tabular-nums">
        Perfectas: {score.perfect} · Bien: {score.ok} · A repasar: {score.retry}
      </p>
    </div>
  );
}
