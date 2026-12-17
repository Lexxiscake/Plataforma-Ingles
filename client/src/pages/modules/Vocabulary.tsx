// Vocabulario A1–B2 por categoría, con frase ejemplo escuchable en cada lección.
import { useEffect, useMemo, useState } from "react";
import { PageSkeleton } from "../../components/PageSkeleton";
import { ModuleHeader, LevelPills } from "../../components/ModuleHeader";
import { LessonPlayer, LessonEntry } from "../../components/LessonPlayer";
import { AudioButton, SlowButton } from "../../components/AudioButton";
import { IconSearch, IconStar } from "../../components/Icons";
import { listVocabulary, ContentItem } from "../../services/contentService";
import { QuizMode, makeOptions, type QuizQuestion } from "../../components/QuizMode";
import { listFavorites } from "../../services/favoriteService";

const LEVELS = ["a1", "a2", "b1", "b2"] as const;
const RENDER_LIMIT = 150;

export default function Vocabulary() {
  const [level, setLevel] = useState<string>("a1");
  const [items, setItems] = useState<ContentItem[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [favIds, setFavIds] = useState<Set<string>>(new Set());
  const [studyAt, setStudyAt] = useState<number | null>(null);
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizRun, setQuizRun] = useState(0);
  function buildQuiz(): QuizQuestion[] {
    const pool = visible.length >= 4 ? visible : filtered;
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 12);
    return shuffled.map((item, qi) => {
      const c = item.content;
      const others = pool.filter((p) => p.id !== item.id).sort(() => Math.random() - 0.5).slice(0, 3);
      const mode = qi % 3;
      if (mode === 1) {
        const { options, correctIndex } = makeOptions(String(c.word ?? ""), others.map((o) => String(o.content.word ?? "")));
        return { id: `${item.id}-q`, itemId: item.id, prompt: c.meaning ?? "", promptSub: "¿Qué palabra en inglés es?", options, correctIndex };
      }
      if (mode === 2) {
        const { options, correctIndex } = makeOptions(c.meaning ?? "", others.map((o) => o.content.meaning ?? ""));
        return { id: `${item.id}-q`, itemId: item.id, prompt: "Escucha la palabra y elige su significado", audioText: String(c.word ?? ""), options, correctIndex, explanation: c.exampleEn ? `En contexto: “${c.exampleEn}”` : undefined };
      }
      const { options, correctIndex } = makeOptions(c.meaning ?? "", others.map((o) => o.content.meaning ?? ""));
      return { id: `${item.id}-q`, itemId: item.id, prompt: String(c.word ?? ""), options, correctIndex };
    });
  }
  const quizQuestions = useMemo(() => (quizOpen ? buildQuiz() : []), [quizOpen, quizRun]); // eslint-disable-line react-hooks/exhaustive-deps


  useEffect(() => {
    setLoading(true);
    setStudyAt(null);
    setCategory("all");
    listVocabulary(level)
      .then((data) => {
        setItems(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [level]);

  useEffect(() => {
    listFavorites()
      .then((favs) => setFavIds(new Set(favs.map((f) => f.itemId))))
      .catch(() => {});
  }, []);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const i of items) {
      const label = i.content.categoryLabel as string | undefined;
      if (label) map.set(label, (map.get(label) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const c = item.content;
      if (category !== "all" && c.categoryLabel !== category) return false;
      if (!q) return true;
      const haystack = `${c.word ?? ""} ${c.meaning ?? ""} ${c.exampleEn ?? ""}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [items, search, category]);

  const visible = filtered.slice(0, RENDER_LIMIT);
  const byId = useMemo(() => new Map(visible.map((i) => [i.id, i])), [visible]);
  const entries: LessonEntry[] = useMemo(
    () =>
      visible.map((item) => ({
        id: item.id,
        front: String(item.content.word ?? "?"),
        audioText: String(item.content.word ?? ""),
        meaning: item.content.meaning,
        extra: item.content.categoryLabel,
      })),
    [visible]
  );

  if (quizOpen) {
    return <QuizMode title={`Quiz de Vocabulario ${level.toUpperCase()}`} questions={quizQuestions} onExit={() => setQuizOpen(false)} onRestart={() => setQuizRun((r) => r + 1)} />;
  }

  if (studyAt !== null) {
    return (
      <LessonPlayer
        title={`Vocabulario ${level.toUpperCase()}`}
        entries={entries}
        startIndex={studyAt}
        onExit={() => setStudyAt(null)}
        renderDetails={(entry) => {
          const c = byId.get(entry.id)?.content ?? {};
          return (
            <div className="mb-4 rounded-xl border border-border bg-surface shadow-card px-4 py-3 flex items-center justify-between gap-3 animate-enter">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.12em] text-text-muted">
                  {c.categoryLabel ?? "Palabra"} · úsala en una frase
                </p>
                <p className="text-sm text-text-primary leading-snug">{c.exampleEn}</p>
                <p className="text-xs text-text-muted">{c.exampleEs}</p>
              </div>
              <span className="flex shrink-0 items-center gap-1">
                <SlowButton text={c.exampleEn ?? entry.front} />
                <AudioButton text={c.exampleEn ?? entry.front} />
              </span>
            </div>
          );
        }}
      />
    );
  }

  return (
    <div>
      <ModuleHeader
        jpMark="Hello"
        eyebrow="Vocabulario · A1–B2 (MCER)"
        title="Vocabulario"
        description="Palabras que la gente usa de verdad, por tema y por nivel. No memorices listas: toca una palabra, escucha su frase ejemplo y aprende la palabra en contexto."
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <LevelPills levels={LEVELS} value={level} onChange={setLevel} ariaLabel="Nivel MCER" />
          <button
            type="button"
            disabled={loading || visible.length === 0}
            onClick={() => setQuizOpen(true)}
            className="px-4 py-2 rounded-full border border-accent text-accent bg-accent-soft text-xs font-medium transition-all active:scale-95 disabled:opacity-50 ml-auto"
          >
            Quiz
          </button>
            <button
              type="button"
              disabled={loading || visible.length === 0}
              onClick={() => setStudyAt(0)}
              className="ml-auto px-4 py-2 rounded-full bg-accent hover:bg-accent-hover text-accent-fg text-xs font-medium transition-all active:scale-95 disabled:opacity-50"
            >
              Estudiar {level.toUpperCase()}
            </button>
          </div>
          <div className="relative max-w-[420px]">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">
              <IconSearch size={15} />
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por palabra, significado o frase…"
              aria-label="Buscar palabra"
              className="w-full border border-border rounded-lg pl-9 pr-3 py-2.5 text-sm bg-surface outline-none focus:border-accent transition-colors"
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1" role="group" aria-label="Categoría">
            <CategoryPill label="Todas" count={items.length} active={category === "all"} onClick={() => setCategory("all")} />
            {categoryCounts.map(([label, count]) => (
              <CategoryPill key={label} label={label} count={count} active={category === label} onClick={() => setCategory(label)} />
            ))}
          </div>
        </div>
        <p className="text-xs text-text-muted mt-2 tabular-nums">
          {loading ? "Cargando…" : `${filtered.length} de ${items.length} palabras · Nivel ${level.toUpperCase()}`}
        </p>
      </ModuleHeader>

      {loading ? (
        <PageSkeleton rows={5} />
      ) : visible.length === 0 ? (
        <p className="text-sm text-text-muted text-center py-8">Sin resultados con ese filtro.</p>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 stagger-children">
          {visible.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStudyAt(idx)}
              aria-label={`Estudiar ${item.content.word}, ${item.content.meaning ?? ""}`}
              className="group relative text-left bg-surface border border-border rounded-xl shadow-card p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-elevated active:scale-[0.98]"
            >
              {favIds.has(item.id) && (
                <span className="absolute top-2 right-2 text-warning">
                  <IconStar size={12} filled />
                </span>
              )}
              <span className="flex items-start justify-between gap-2">
                <span className="text-lg font-semibold text-text-primary group-hover:text-accent transition-colors leading-snug">
                  {item.content.word}
                </span>
                <span className="text-text-muted shrink-0 mt-0.5" aria-hidden="true">
                  <IconVolMono />
                </span>
              </span>
              <span className="block text-xs text-text-muted truncate mt-1">{item.content.meaning}</span>
              {item.content.exampleEn && (
                <span className="block text-[11px] text-text-secondary italic truncate mt-1.5">“{item.content.exampleEn}”</span>
              )}
              {item.content.categoryLabel && (
                <span className="inline-block mt-2 px-2 py-0.5 rounded-full bg-bg-secondary text-[10px] font-medium text-text-secondary">
                  {item.content.categoryLabel}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
      {filtered.length > RENDER_LIMIT && (
        <p className="text-xs text-text-muted mt-3 text-center">
          Mostrando {RENDER_LIMIT} de {filtered.length} resultados — refina la búsqueda para ver más específicos.
        </p>
      )}
    </div>
  );
}

function CategoryPill({ label, count, active, onClick }: { label: string; count: number; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 px-3 py-2 min-h-[40px] rounded-full text-xs font-medium border transition-all duration-150 active:scale-95 ${
        active
          ? "bg-accent text-accent-fg border-accent"
          : "bg-surface text-text-secondary border-border hover:border-border-strong hover:text-text-primary"
      }`}
    >
      {label} <span className="tabular-nums opacity-70">· {count}</span>
    </button>
  );
}

// Indicador decorativo de "tiene audio" (la reproducción ocurre en la lección).
function IconVolMono() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5 6 9H2v6h4l5 4z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
    </svg>
  );
}
