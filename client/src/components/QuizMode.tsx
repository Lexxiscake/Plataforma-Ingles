import { useRef, useState } from "react";
import { speakJapanese } from "./AudioButton";
import { IconCheck, IconChevronLeft } from "./Icons";
import { submitReview } from "../services/reviewService";

export interface QuizQuestion {
  id: string;
  itemId: string;
  prompt: string;
  promptSub?: string;
  audioText?: string;
  kind?: "choice" | "typing";
  options?: string[];
  correctIndex?: number;
  correctText?: string;
  explanation?: string;
}

/** Baraja opciones y devuelve la lista final con la posición correcta. */
export function makeOptions(correct: string, distractors: string[]): { options: string[]; correctIndex: number } {
  const pool = [...new Set([correct, ...distractors].filter(Boolean))].slice(0, 4);
  const options = pool.sort(() => Math.random() - 0.5);
  return { options, correctIndex: options.indexOf(correct) };
}

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

// Quiz estilo Duolingo: pregunta → elige/escribe → comprobar → corrección inmediata
// con corazones, barra de progreso y registro al SRS al resolver cada pregunta.
export function QuizMode({
  title,
  questions,
  onExit,
  onRestart,
}: {
  title: string;
  questions: QuizQuestion[];
  onExit: () => void;
  onRestart?: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [typed, setTyped] = useState("");
  const [checked, setChecked] = useState<null | boolean>(null);
  const [hearts, setHearts] = useState(3);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [busy, setBusy] = useState(false);
  const submittedRef = useRef<Set<string>>(new Set());

  const current = questions[index] ?? null;
  const total = questions.length;
  const pct = total ? Math.round((index / total) * 100) : 0;

  function resetAll() {
    setIndex(0);
    setSelected(null);
    setTyped("");
    setChecked(null);
    setHearts(3);
    setCorrectCount(0);
    setFinished(false);
    submittedRef.current = new Set();
  }

  async function submitOnce(q: QuizQuestion, quality: 0 | 5) {
    if (submittedRef.current.has(q.id)) return;
    submittedRef.current.add(q.id);
    try {
      await submitReview(q.itemId, quality);
    } catch { /* best-effort */ }
  }

  async function check() {
    if (!current || checked !== null || busy) return;
    const isTyping = current.kind === "typing";
    const ok = isTyping
      ? normalize(typed) === normalize(current.correctText ?? "")
      : selected === current.correctIndex;
    setChecked(ok);
    if (ok) setCorrectCount((c) => c + 1);
    else setHearts((h) => Math.max(0, h - 1));
    setBusy(true);
    await submitOnce(current, ok ? 5 : 0);
    setBusy(false);
  }

  function next() {
    const isLast = index + 1 >= total;
    const heartsAfter = checked === false ? hearts : hearts;
    setSelected(null);
    setTyped("");
    setChecked(null);
    if (isLast || heartsAfter <= 0) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
    }
  }

  if (!questions.length) {
    return (
      <div className="max-w-[480px] mx-auto text-center py-10">
        <p className="text-sm text-text-secondary mb-4">No hay suficientes ítems para hacer un quiz todavía.</p>
        <button type="button" onClick={onExit} className="px-4 py-2 bg-accent text-accent-fg rounded-md text-sm font-medium">
          Volver
        </button>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="max-w-[480px] mx-auto">
        <div className="bg-surface border border-border rounded-2xl shadow-card p-8 text-center animate-enter">
          <div className="mx-auto w-14 h-14 rounded-full bg-success-soft text-success flex items-center justify-center animate-pop mb-4">
            <IconCheck size={26} />
          </div>
          <h2 className="text-xl font-medium text-text-primary mb-1">
            {hearts === 0 ? "Sin corazones — ¡pero buen intento!" : "¡Quiz completado!"}
          </h2>
          <p className="text-sm text-text-secondary mb-5 tabular-nums">
            {correctCount} de {total} correctas · {"♥".repeat(hearts)}{"♡".repeat(3 - hearts)} corazones
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-2">
            <button
              type="button"
              onClick={() => { resetAll(); onRestart?.(); }}
              className="px-4 py-2.5 bg-accent hover:bg-accent-hover text-accent-fg rounded-md text-sm font-medium transition-all active:scale-[0.98]"
            >
              Repetir quiz
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-4 py-2.5 bg-bg-secondary border border-border hover:border-border-strong rounded-md text-sm text-text-primary transition-all active:scale-[0.98]"
            >
              Volver al módulo
            </button>
          </div>
        </div>
      </div>
    );
  }

  const q = current!;
  const isTyping = q.kind === "typing";

  return (
    <div className="max-w-[560px] mx-auto">
      <div className="flex items-center justify-between mb-2">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary transition-colors py-1"
        >
          <IconChevronLeft size={16} /> Salir
        </button>
        <span className="text-xs font-medium text-text-secondary">{title}</span>
        <span className="text-sm text-danger tabular-nums" aria-label={`${hearts} corazones`}>
          {"♥".repeat(hearts)}
          <span className="text-text-muted">{"♡".repeat(3 - hearts)}</span>
        </span>
      </div>

      <div className="h-2.5 w-full bg-bg-tertiary rounded-full overflow-hidden mb-6" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progreso del quiz">
        <div className="h-full bg-accent rounded-full transition-[width] duration-300 ease-out" style={{ width: `${pct}%` }} />
      </div>

      <div key={q.id} className="animate-enter">
        <div className="text-center mb-6">
          {q.audioText && (
            <button
              type="button"
              onClick={() => speakJapanese(q.audioText!)}
              className="mx-auto mb-4 w-16 h-16 rounded-full bg-accent hover:bg-accent-hover text-accent-fg flex items-center justify-center text-xl transition-all active:scale-95 shadow-card"
              aria-label="Escuchar audio"
            >
              ▶
            </button>
          )}
          <p className="font-jp text-5xl text-text-primary leading-tight select-none">{q.prompt}</p>
          {q.promptSub && <p className="text-sm text-text-muted mt-2">{q.promptSub}</p>}
        </div>

        {isTyping ? (
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") void check(); }}
            disabled={checked !== null}
            placeholder="Escribe la respuesta…"
            aria-label="Tu respuesta"
            autoFocus
            className="w-full border border-border rounded-xl px-4 py-3.5 text-lg text-center outline-none focus:border-accent transition-colors bg-surface"
          />
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {(q.options ?? []).map((opt, oi) => {
              const isCorrect = oi === q.correctIndex;
              const wasPicked = selected === oi;
              return (
                <button
                  key={opt + oi}
                  type="button"
                  disabled={checked !== null}
                  onClick={() => setSelected(oi)}
                  className={`px-3 py-4 rounded-xl border-2 text-base font-medium transition-all active:scale-[0.98] ${
                    checked === null
                      ? wasPicked
                        ? "border-accent bg-accent-soft text-accent"
                        : "border-border bg-surface text-text-primary hover:border-border-strong shadow-card"
                      : isCorrect
                        ? "border-success bg-success-soft text-success"
                        : wasPicked
                          ? "border-danger bg-danger-soft text-danger"
                          : "border-border bg-surface text-text-muted"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {checked === null ? (
          <button
            type="button"
            disabled={isTyping ? !typed.trim() : selected === null}
            onClick={() => void check()}
            className="w-full mt-6 py-3.5 rounded-xl bg-accent hover:bg-accent-hover text-accent-fg text-sm font-bold uppercase tracking-wide transition-all active:scale-[0.98] disabled:opacity-40"
          >
            Comprobar
          </button>
        ) : (
          <div className={`mt-6 rounded-2xl px-5 py-4 animate-enter ${checked ? "bg-success-soft" : "bg-danger-soft"}`}>
            <p className={`flex items-center gap-2 font-bold ${checked ? "text-success" : "text-danger"}`}>
              {checked ? <><IconCheck size={18} /> ¡Correcto!</> : "Respuesta correcta:"}
            </p>
            {!checked && (
              <p className="text-sm text-text-primary mt-1 font-medium">
                {isTyping ? q.correctText : q.options?.[q.correctIndex ?? 0]}
              </p>
            )}
            {q.explanation && <p className="text-xs text-text-secondary mt-1 leading-relaxed">{q.explanation}</p>}
            <button
              type="button"
              onClick={next}
              className={`w-full mt-3 py-3 rounded-xl text-sm font-bold uppercase tracking-wide transition-all active:scale-[0.98] text-white ${
                checked ? "bg-success" : "bg-danger"
              }`}
            >
              Continuar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
