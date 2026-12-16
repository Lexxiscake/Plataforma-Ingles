// Lecturas graduadas: escucha cada párrafo, lee, y responde la comprensión.
import { useEffect, useState } from "react";
import { PageSkeleton } from "../components/PageSkeleton";
import { ModuleHeader, LevelPills } from "../components/ModuleHeader";
import { AudioButton, SlowButton } from "../components/AudioButton";
import { IconCheck, IconChevronLeft } from "../components/Icons";
import { listByModule, ContentItem } from "../services/contentService";
import { submitReview } from "../services/reviewService";

const LEVELS = ["all", "a2", "b1", "b2"] as const;

export default function Reading() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [level, setLevel] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ContentItem | null>(null);

  useEffect(() => {
    setLoading(true);
    setSelected(null);
    listByModule("reading", level === "all" ? undefined : level)
      .then((data) => {
        setItems(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [level]);

  if (selected) {
    return <PassageView item={selected} onExit={() => setSelected(null)} />;
  }

  return (
    <div>
      <ModuleHeader
        jpMark="Read"
        eyebrow="Lectura graduada · A2–B2"
        title="Lecturas"
        description="Historias cortas a tu nivel, con audio por párrafo y preguntas de comprensión. Leer es la forma silenciosa de aprender vocabulario: 5 minutos al día suman miles de palabras al año."
      >
        <LevelPills levels={LEVELS} value={level} onChange={setLevel} ariaLabel="Nivel MCER" />
        <p className="text-xs text-text-muted mt-3 tabular-nums">{loading ? "Cargando…" : `${items.length} lecturas`}</p>
      </ModuleHeader>

      {loading ? (
        <PageSkeleton rows={4} />
      ) : items.length === 0 ? (
        <p className="text-sm text-text-muted text-center py-8">Todavía no hay lecturas para este nivel.</p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-2 stagger-children">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
              className="group text-left bg-surface border border-border rounded-2xl shadow-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-elevated active:scale-[0.98]"
            >
              <span className="inline-block px-2 py-0.5 rounded-full bg-accent-soft text-accent text-[10px] font-bold uppercase mb-2">
                {item.jlptLevel}
              </span>
              <span className="block text-base font-medium text-text-primary group-hover:text-accent transition-colors">
                {item.content.title}
              </span>
              <span className="block text-xs text-text-muted mt-1 line-clamp-2">{String(item.content.paragraphs?.[0] ?? "")}</span>
              <span className="block text-[11px] text-text-secondary mt-2 tabular-nums">
                {item.content.paragraphs?.length ?? 0} párrafos · {item.content.questions?.length ?? 0} preguntas
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function PassageView({ item, onExit }: { item: ContentItem; onExit: () => void }) {
  const c = item.content;
  const paragraphs: string[] = c.paragraphs ?? [];
  const translations: string[] = c.translations ?? [];
  const questions: { text: string; options: string[]; correctIndex: number }[] = c.questions ?? [];
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (busy) return;
    setBusy(true);
    const correct = questions.filter((q, i) => answers[i] === q.correctIndex).length;
    const pct = questions.length ? correct / questions.length : 0;
    try {
      await submitReview(item.id, pct >= 0.8 ? 5 : pct >= 0.5 ? 3 : 0);
    } catch {
      // El registro SRS es best-effort en esta vista
    } finally {
      setBusy(false);
      setSubmitted(true);
    }
  }

  const correctCount = questions.filter((q, i) => answers[i] === q.correctIndex).length;

  return (
    <div className="max-w-[680px] mx-auto">
      <button
        type="button"
        onClick={onExit}
        className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary transition-colors py-1 mb-3"
      >
        <IconChevronLeft size={16} /> Volver a lecturas
      </button>

      <article className="bg-surface border border-border rounded-2xl shadow-card p-6 animate-enter">
        <p className="text-[11px] uppercase tracking-[0.14em] text-text-muted mb-1">
          Lectura · {item.jlptLevel.toUpperCase()}
        </p>
        <h1 className="text-2xl font-medium text-text-primary mb-5">{c.title}</h1>
        <div className="space-y-4">
          {paragraphs.map((p, i) => (
            <div key={i} className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[15px] text-text-primary leading-relaxed">{p}</p>
                {translations[i] && <p className="text-xs text-text-muted mt-1 leading-relaxed">{translations[i]}</p>}
              </div>
              <span className="flex shrink-0 items-center gap-1 mt-0.5">
                <SlowButton text={p} />
                <AudioButton text={p} />
              </span>
            </div>
          ))}
        </div>
      </article>

      <section className="mt-5 bg-surface border border-border rounded-2xl shadow-card p-6 animate-enter">
        <h2 className="text-base font-medium text-text-primary mb-4">Comprueba tu comprensión</h2>
        <div className="space-y-5">
          {questions.map((q, qi) => (
            <div key={qi}>
              <p className="text-sm font-medium text-text-primary mb-2">
                {qi + 1}. {q.text}
              </p>
              <div className="space-y-1.5">
                {q.options.map((opt, oi) => {
                  const picked = answers[qi] === oi;
                  const isCorrect = oi === q.correctIndex;
                  return (
                    <button
                      key={oi}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((a) => ({ ...a, [qi]: oi }))}
                      className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-left transition-all ${
                        submitted
                          ? isCorrect
                            ? "border-success bg-success-soft text-success font-medium"
                            : picked
                              ? "border-danger bg-danger-soft text-danger"
                              : "border-border text-text-muted"
                          : picked
                            ? "border-accent bg-accent-soft text-accent font-medium"
                            : "border-border text-text-secondary hover:border-border-strong hover:text-text-primary"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {!submitted ? (
          <button
            type="button"
            disabled={Object.keys(answers).length < questions.length || busy}
            onClick={submit}
            className="w-full mt-6 py-2.5 bg-accent hover:bg-accent-hover text-accent-fg rounded-lg text-sm font-medium transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {busy ? "Guardando…" : "Comprobar respuestas"}
          </button>
        ) : (
          <p className="mt-6 flex items-center justify-center gap-2 rounded-lg bg-success-soft text-success px-4 py-3 text-sm font-medium">
            <IconCheck size={16} />
            {correctCount} de {questions.length} correctas — registrado en tu repaso.
          </p>
        )}
      </section>
    </div>
  );
}
