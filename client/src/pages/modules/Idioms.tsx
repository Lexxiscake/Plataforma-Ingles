// Expresiones reales: idioms y phrasal verbs que ningún libro de gramática enseña.
import { useEffect, useMemo, useState } from "react";
import { PageSkeleton } from "../../components/PageSkeleton";
import { ModuleHeader, LevelPills } from "../../components/ModuleHeader";
import { LessonPlayer, LessonEntry } from "../../components/LessonPlayer";
import { AudioButton } from "../../components/AudioButton";
import { IconStar } from "../../components/Icons";
import { listIdioms, ContentItem } from "../../services/contentService";
import { QuizMode, makeOptions, type QuizQuestion } from "../../components/QuizMode";
import { listFavorites } from "../../services/favoriteService";

const LEVELS = ["all", "a1", "a2", "b1", "b2"] as const;

export default function Idioms() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [level, setLevel] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [favIds, setFavIds] = useState<Set<string>>(new Set());
  const [studyAt, setStudyAt] = useState<number | null>(null);
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizRun, setQuizRun] = useState(0);
  function buildQuiz(): QuizQuestion[] {
    const pool = items.length >= 4 ? items : items;
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 12);
    return shuffled.map((item, qi) => {
      const c = item.content;
      const others = pool.filter((p) => p.id !== item.id).sort(() => Math.random() - 0.5).slice(0, 3);
      if (qi % 2 === 1) {
        const { options, correctIndex } = makeOptions(String(c.idiom ?? ""), others.map((o) => String(o.content.idiom ?? "")));
        return { id: `${item.id}-q`, itemId: item.id, prompt: c.meaning ?? "", promptSub: "¿Qué expresión en inglés es?", options, correctIndex, explanation: c.exampleEn ? `En contexto: “${c.exampleEn}”` : undefined };
      }
      const { options, correctIndex } = makeOptions(c.meaning ?? "", others.map((o) => o.content.meaning ?? ""));
      return { id: `${item.id}-q`, itemId: item.id, prompt: String(c.idiom ?? ""), audioText: String(c.idiom ?? ""), options, correctIndex };
    });
  }
  const quizQuestions = useMemo(() => (quizOpen ? buildQuiz() : []), [quizOpen, quizRun]); // eslint-disable-line react-hooks/exhaustive-deps


  useEffect(() => {
    setLoading(true);
    setStudyAt(null);
    listIdioms(level === "all" ? undefined : level)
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

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => `${i.content.idiom ?? ""} ${i.content.meaning ?? ""}`.toLowerCase().includes(q));
  }, [items, search]);

  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const entries: LessonEntry[] = useMemo(
    () =>
      visible.map((item) => ({
        id: item.id,
        front: String(item.content.idiom ?? "?"),
        audioText: String(item.content.exampleEn ?? item.content.idiom ?? ""),
        meaning: item.content.meaning,
        extra: item.content.categoryLabel,
      })),
    [items]
  );

  if (quizOpen) {
    return <QuizMode title={"Quiz de Expresiones"} questions={quizQuestions} onExit={() => setQuizOpen(false)} onRestart={() => setQuizRun((r) => r + 1)} />;
  }

  if (studyAt !== null) {
    return (
      <LessonPlayer
        title="Expresiones reales"
        entries={entries}
        startIndex={studyAt}
        onExit={() => setStudyAt(null)}
        renderDetails={(entry) => {
          const c = byId.get(entry.id)?.content ?? {};
          return (
            <div className="mb-4 rounded-xl border border-border bg-surface shadow-card px-4 py-3 flex items-center justify-between gap-3 animate-enter">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.12em] text-text-muted">Úsala en esta frase</p>
                <p className="text-sm text-text-primary leading-snug">{c.exampleEn}</p>
                <p className="text-xs text-text-muted">{c.exampleEs}</p>
              </div>
              <AudioButton text={c.exampleEn ?? entry.front} />
            </div>
          );
        }}
      />
    );
  }

  return (
    <div>
      <ModuleHeader
        jpMark="★"
        eyebrow="Expresiones · A1–B2"
        title="Expresiones reales"
        description="Lo que la gente dice de verdad: modismos («piece of cake»), phrasal verbs (turn it off) y muletillas para sonar natural. Apréndelas con su frase, nunca palabra por palabra."
      >
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar expresión o significado…"
            aria-label="Buscar expresión"
            className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-surface outline-none focus:border-accent transition-colors"
          />
          <LevelPills levels={LEVELS} value={level} onChange={setLevel} ariaLabel="Nivel MCER" />
          <button
            type="button"
            disabled={loading || items.length === 0}
            onClick={() => setQuizOpen(true)}
            className="px-4 py-2 rounded-full border border-accent text-accent bg-accent-soft text-xs font-medium transition-all active:scale-95 disabled:opacity-50 ml-auto"
          >
            Quiz
          </button>
          <button
            type="button"
            disabled={loading || items.length === 0}
            onClick={() => setStudyAt(0)}
            className="ml-auto px-4 py-2 rounded-full bg-accent hover:bg-accent-hover text-accent-fg text-xs font-medium transition-all active:scale-95 disabled:opacity-50"
          >
            Estudiar expresiones
          </button>
        </div>
        <p className="text-xs text-text-muted mt-3 tabular-nums">
          {loading ? "Cargando…" : `${items.length} expresiones`}
        </p>
      </ModuleHeader>

      {loading ? (
        <PageSkeleton rows={5} />
      ) : items.length === 0 ? (
        <p className="text-sm text-text-muted text-center py-8">Sin resultados con ese filtro.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 stagger-children">
          {visible.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStudyAt(idx)}
              aria-label={`Estudiar expresión ${item.content.idiom}`}
              className="group relative text-left bg-surface border border-border rounded-xl shadow-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-elevated active:scale-[0.98]"
            >
              {favIds.has(item.id) && (
                <span className="absolute top-2.5 right-2.5 text-warning">
                  <IconStar size={12} filled />
                </span>
              )}
              <span className="block text-base font-semibold text-text-primary group-hover:text-accent transition-colors leading-snug">
                {item.content.idiom}
              </span>
              <span className="block text-xs text-text-secondary mt-1 leading-relaxed">{item.content.meaning}</span>
              {item.content.exampleEn && (
                <span className="block text-[11px] text-text-muted italic truncate mt-2">“{item.content.exampleEn}”</span>
              )}
              <span className="inline-block mt-2 px-2 py-0.5 rounded-full bg-bg-secondary text-[10px] font-medium text-text-secondary uppercase">
                {item.jlptLevel}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
