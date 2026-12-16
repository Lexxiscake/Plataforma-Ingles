// Gramática — ruta de reglas por nivel CEFR: explicación, ejemplos con audio,
// errores típicos y un tip práctico por tema.
import { useEffect, useMemo, useState } from "react";
import { PageSkeleton } from "../../components/PageSkeleton";
import { ModuleHeader, LevelPills } from "../../components/ModuleHeader";
import { AudioButton, SlowButton } from "../../components/AudioButton";
import { IconCheck } from "../../components/Icons";
import { listGrammar, ContentItem } from "../../services/contentService";

const LEVELS = ["all", "a1", "a2", "b1", "b2"] as const;

export default function Grammar() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [level, setLevel] = useState<string>("all");
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    listGrammar(level === "all" ? undefined : level)
      .then((data) => {
        setItems(data);
        setIndex(0);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [level]);

  const selected = items[index] ?? null;
  const pct = useMemo(
    () => (items.length ? Math.round(((index + 1) / items.length) * 100) : 0),
    [index, items.length]
  );

  if (loading) return <PageSkeleton rows={4} />;

  return (
    <div>
      <ModuleHeader
        jpMark="be"
        eyebrow="Gramática · Ruta A1 → B2"
        title="Gramática"
        description="Cada regla en orden, con ejemplos para escuchar y el error típico mostrado tal cual — para reconocerlo antes de cometerlo. Una idea por tema, sin ahogarte en teoría."
      >
        <LevelPills levels={LEVELS} value={level} onChange={setLevel} ariaLabel="Nivel MCER" />
        <p className="text-xs text-text-muted mt-3 tabular-nums">
          {items.length} temas{level !== "all" ? ` · Nivel ${level.toUpperCase()}` : ""} · Tema{" "}
          {items.length ? index + 1 : 0} de {items.length}
        </p>
      </ModuleHeader>

      {items.length === 0 ? (
        <p className="text-sm text-text-muted text-center py-8">Todavía no hay temas para este nivel.</p>
      ) : (
        <div className="flex flex-col lg:flex-row gap-4 items-start">
          <nav
            aria-label="Temas de gramática"
            className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible w-full lg:w-[264px] shrink-0 pb-1 lg:pb-0 -mx-1 px-1"
          >
            {items.map((item, i) => {
              const active = i === index;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-current={active ? "true" : undefined}
                  className={`flex items-center gap-2.5 shrink-0 text-left px-3 py-2.5 rounded-xl border text-sm transition-all duration-150 active:scale-[0.98] ${
                    active
                      ? "bg-surface border-accent text-text-primary font-medium shadow-card"
                      : "bg-transparent border-transparent text-text-secondary hover:bg-bg-tertiary/60 hover:text-text-primary"
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold tabular-nums shrink-0 uppercase ${
                      active ? "bg-accent text-accent-fg" : "bg-bg-tertiary text-text-secondary"
                    }`}
                  >
                    {item.jlptLevel}
                  </span>
                  <span className="whitespace-nowrap lg:whitespace-normal">{item.content.title}</span>
                </button>
              );
            })}
          </nav>

          {selected && (
            <article
              key={selected.id}
              className="flex-1 w-full min-w-0 bg-surface border border-border rounded-2xl shadow-card p-5 sm:p-6 animate-enter"
            >
              <p className="text-[11px] uppercase tracking-[0.14em] text-text-muted mb-1">
                Tema {index + 1} de {items.length} · {selected.jlptLevel.toUpperCase()}
              </p>
              <h2 className="text-xl font-medium text-text-primary mb-2">{selected.content.title}</h2>
              <p className="text-sm text-text-secondary mb-5 leading-relaxed">{selected.content.explanation}</p>

              {selected.content.examples?.length > 0 && (
                <div className="space-y-2 mb-5">
                  {selected.content.examples.map((ex: any, i: number) => (
                    <div
                      key={i}
                      className="bg-bg-secondary border border-border rounded-xl p-3.5 flex items-start justify-between gap-3 transition-colors hover:border-border-strong"
                    >
                      <div className="min-w-0">
                        <p className="text-base text-text-primary leading-snug">{ex.en}</p>
                        <p className="text-xs text-text-muted mt-0.5">{ex.es}</p>
                      </div>
                      <span className="flex shrink-0 items-center gap-1">
                        <SlowButton text={ex.en} />
                        <AudioButton text={ex.en} />
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {selected.content.commonMistakes?.length > 0 && (
                <div className="space-y-2 mb-5">
                  <h3 className="text-sm font-medium text-text-primary">Evita este error típico</h3>
                  {selected.content.commonMistakes.map((m: any, i: number) => (
                    <div key={i} className="rounded-xl border border-border overflow-hidden">
                      <p className="bg-danger-soft text-danger px-3.5 py-2.5 text-sm">{m.wrong}</p>
                      <p className="bg-success-soft text-success px-3.5 py-2.5 text-sm flex items-center gap-2">
                        <IconCheck size={14} />
                        <span>{m.right}</span>
                      </p>
                      {m.explanation && (
                        <p className="bg-surface text-xs text-text-secondary px-3.5 py-2.5 leading-relaxed">{m.explanation}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {selected.content.tip && (
                <p className="rounded-xl bg-accent-soft text-accent px-4 py-3 text-sm leading-relaxed mb-6">
                  <span className="font-medium">Tip: </span>
                  {selected.content.tip}
                </p>
              )}

              <div className="flex items-center justify-between gap-2 pt-4 border-t border-border">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => setIndex(index - 1)}
                  className="px-4 py-2 rounded-lg border border-border text-sm text-text-secondary hover:text-text-primary hover:border-border-strong transition-all active:scale-[0.97] disabled:opacity-40"
                >
                  ← Anterior
                </button>
                <span className="text-xs text-text-muted tabular-nums hidden sm:block">{pct}% de la ruta</span>
                <button
                  type="button"
                  disabled={index >= items.length - 1}
                  onClick={() => setIndex(index + 1)}
                  className="px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-accent-fg text-sm font-medium transition-all active:scale-[0.97] disabled:opacity-40"
                >
                  Siguiente tema →
                </button>
              </div>
            </article>
          )}
        </div>
      )}
    </div>
  );
}
