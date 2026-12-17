// Abecedario — las 26 letras como primera victoria: nombre, sonido y palabra
// ejemplo. Tocar una letra abre la sesión continua de flashcards.
import { useEffect, useMemo, useState } from "react";
import { GridSkeleton } from "../../components/PageSkeleton";
import { ModuleHeader } from "../../components/ModuleHeader";
import { LessonPlayer, LessonEntry } from "../../components/LessonPlayer";
import { AudioButton } from "../../components/AudioButton";
import { IconStar } from "../../components/Icons";
import { listAlphabet, ContentItem } from "../../services/contentService";
import { QuizMode, makeOptions, type QuizQuestion } from "../../components/QuizMode";
import { listFavorites } from "../../services/favoriteService";

export default function Alphabet() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [favIds, setFavIds] = useState<Set<string>>(new Set());
  const [studyAt, setStudyAt] = useState<number | null>(null);
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizRun, setQuizRun] = useState(0);
  function buildQuiz(): QuizQuestion[] {
    const pool = items.length >= 4 ? items : filtered;
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 12);
    return shuffled.map((item, qi) => {
      const c = item.content;
      const others = pool.filter((p) => p.id !== item.id).sort(() => Math.random() - 0.5).slice(0, 3);
      const mode = qi % 3;
      if (mode === 1) {
        const { options, correctIndex } = makeOptions(String(c.exampleWord ?? ""), others.map((o) => String(o.content.exampleWord ?? "")));
        return { id: `${item.id}-q`, itemId: item.id, prompt: String(c.letter ?? ""), promptSub: "¿Con qué palabra empieza esta letra?", options, correctIndex, explanation: `${c.letter} suena como en «${c.exampleWord}» (${c.meaning}).` };
      }
      if (mode === 2) {
        const { options, correctIndex } = makeOptions(String(c.letter ?? ""), others.map((o) => String(o.content.letter ?? "")));
        return { id: `${item.id}-q`, itemId: item.id, prompt: "Escucha la letra y elígela", audioText: String(c.letter ?? ""), options, correctIndex };
      }
      const { options, correctIndex } = makeOptions(String(c.name ?? ""), others.map((o) => String(o.content.name ?? "")));
      return { id: `${item.id}-q`, itemId: item.id, prompt: String(c.letter ?? ""), promptSub: "¿Cómo se nombra esta letra?", options, correctIndex, explanation: `La letra ${c.letter} se nombra «${c.name}».` };
    });
  }
  const quizQuestions = useMemo(() => (quizOpen ? buildQuiz() : []), [quizOpen, quizRun]); // eslint-disable-line react-hooks/exhaustive-deps


  useEffect(() => {
    setLoading(true);
    listAlphabet()
      .then((data) => {
        setItems(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
    listFavorites()
      .then((favs) => setFavIds(new Set(favs.map((f) => f.itemId))))
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => {
      const c = i.content;
      return (
        String(c.letter ?? "").toLowerCase().includes(q) ||
        String(c.exampleWord ?? "").toLowerCase().includes(q) ||
        String(c.meaning ?? "").toLowerCase().includes(q)
      );
    });
  }, [items, search]);

  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const entries: LessonEntry[] = useMemo(
    () =>
      filtered.map((i) => ({
        id: i.id,
        front: String(i.content.letter ?? "?"),
        audioText: String(i.content.letter ?? ""),
        romaji: i.content.name ? `se dice: ${i.content.name}` : null,
        meaning: i.content.exampleWord,
        extra: i.content.meaning,
      })),
    [filtered]
  );

  if (quizOpen) {
    return <QuizMode title={"Quiz del Abecedario"} questions={quizQuestions} onExit={() => setQuizOpen(false)} onRestart={() => setQuizRun((r) => r + 1)} />;
  }

  if (studyAt !== null) {
    return (
      <LessonPlayer
        title="Abecedario"
        entries={entries}
        startIndex={studyAt}
        onExit={() => setStudyAt(null)}
        renderDetails={(entry) => {
          const c = byId.get(entry.id)?.content ?? {};
          return (
            <div className="mb-4 rounded-xl border border-border bg-surface shadow-card px-4 py-3 flex items-center justify-between gap-3 animate-enter">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.12em] text-text-muted">Escucha la frase</p>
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
        jpMark="Aa"
        eyebrow="Base A1 · Los cimientos"
        title="Abecedario"
        description="26 letras, 26 sonidos nuevos. Aprende el nombre de cada letra con una palabra que ya conoces — deletrear es la mitad de entender el inglés escrito. Toca una letra para estudiarla en sesión."
      >
        <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por letra, palabra o significado…"
            aria-label="Buscar letra"
            className="flex-1 min-w-0 border border-border rounded-lg px-3 py-2.5 text-sm bg-surface outline-none focus:border-accent transition-colors"
          />
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={() => setQuizOpen(true)}
            className="px-4 py-2.5 rounded-lg border border-accent text-accent bg-accent-soft text-sm font-medium transition-all active:scale-[0.97] disabled:opacity-50 shrink-0"
          >
            Quiz
          </button>
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={() => setStudyAt(0)}
            className="px-4 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-accent-fg text-sm font-medium transition-all active:scale-[0.97] disabled:opacity-50 shrink-0"
          >
            Estudiar desde la A
          </button>
        </div>
        <p className="text-xs text-text-muted mt-3 tabular-nums">
          {loading ? "Cargando…" : `${filtered.length} de ${items.length} letras`}
        </p>
      </ModuleHeader>

      {loading ? (
        <GridSkeleton count={26} className="grid-cols-4 sm:grid-cols-6 lg:grid-cols-8" />
      ) : filtered.length === 0 ? (
        <p className="text-sm text-text-muted text-center py-8">Sin coincidencias para “{search}”.</p>
      ) : (
        <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2 stagger-children">
          {filtered.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStudyAt(idx)}
              aria-label={`Estudiar letra ${item.content.letter}: ${item.content.exampleWord}`}
              className="group relative bg-surface border border-border rounded-xl shadow-card px-2 py-3.5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-elevated active:scale-[0.96]"
            >
              {favIds.has(item.id) && (
                <span className="absolute top-1.5 right-1.5 text-warning">
                  <IconStar size={11} filled />
                </span>
              )}
              <span className="block text-[28px] leading-none font-semibold text-text-primary group-hover:text-accent transition-colors">
                {item.content.letter}
              </span>
              <span className="block text-[11px] text-text-muted mt-1.5 truncate">
                {item.content.exampleWord} · {item.content.meaning}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
