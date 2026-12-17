// Verbos y tiempos — laboratorio de conjugación: de cada verbo irregular se
// generan presente, continuo, pasado, perfecto y futuro, y se estudia en sesión.
import { useEffect, useMemo, useState } from "react";
import { PageSkeleton } from "../../components/PageSkeleton";
import { ModuleHeader, LevelPills } from "../../components/ModuleHeader";
import { LessonPlayer, LessonEntry } from "../../components/LessonPlayer";
import { AudioButton, speakJapanese } from "../../components/AudioButton";
import { IconSearch, IconStar } from "../../components/Icons";
import { listVerbs, ContentItem } from "../../services/contentService";
import { QuizMode, makeOptions, type QuizQuestion } from "../../components/QuizMode";
import { listFavorites } from "../../services/favoriteService";

interface VerbContent {
  base: string;
  past: string;
  participle: string;
  meaning: string;
  exampleEn?: string;
  exampleEs?: string;
}

function ingForm(base: string): string {
  if (base.endsWith("ie")) return `${base.slice(0, -2)}ying`;
  if (base.endsWith("e") && !base.endsWith("ee")) return `${base.slice(0, -1)}ing`;
  const vowelGroups = base.match(/[aeiou]+/g)?.length ?? 0;
  const cvc = /[^aeiouwxy][aeiou][^aeiouwxy]$/.test(base);
  if (vowelGroups === 1 && cvc) return `${base}${base[base.length - 1]}ing`;
  return `${base}ing`;
}

function thirdPerson(base: string): string {
  if (/(s|x|z|ch|sh|o)$/.test(base)) return `${base}es`;
  if (/[^aeiou]y$/.test(base)) return `${base.slice(0, -1)}ies`;
  return `${base}s`;
}

// Verbos con formas supletivas que ninguna regla genera bien.
const SPECIAL: Record<string, { third?: string; ing?: string; presentHe?: string }> = {
  be: { third: "is", ing: "being", presentHe: "she is" },
  have: { third: "has" },
  do: { third: "does" },
};

function tenseRows(c: VerbContent): { tense: string; i: string; heSheIt: string }[] {
  const special = SPECIAL[c.base];
  const ing = special?.ing ?? ingForm(c.base);
  const third = special?.third ?? thirdPerson(c.base);
  return [
    { tense: "Presente simple", i: c.base === "be" ? "I am" : `I ${c.base}`, heSheIt: special?.presentHe ?? `she ${third}` },
    { tense: "Presente continuo (ahora)", i: `I am ${ing}`, heSheIt: `she is ${ing}` },
    { tense: "Pasado simple", i: `I ${c.past}`, heSheIt: `she ${c.past}` },
    { tense: "Pasado continuo", i: `I was ${ing}`, heSheIt: `she was ${ing}` },
    { tense: "Presente perfecto", i: `I have ${c.participle}`, heSheIt: `she has ${c.participle}` },
    { tense: "Futuro (will)", i: `I will ${c.base}`, heSheIt: `she will ${c.base}` },
    { tense: "Futuro planeado (going to)", i: `I am going to ${c.base}`, heSheIt: `she is going to ${c.base}` },
  ];
}

const LEVEL_FILTERS = ["all", "a1", "a2", "b1", "b2"] as const;

export default function Verbs() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [favIds, setFavIds] = useState<Set<string>>(new Set());
  const [studyAt, setStudyAt] = useState<number | null>(null);
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizRun, setQuizRun] = useState(0);
  function buildQuiz(): QuizQuestion[] {
    const pool = filtered.length >= 4 ? filtered : items;
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 12);
    return shuffled.map((item, qi) => {
      const c = item.content as unknown as VerbContent;
      const others = pool.filter((p) => p.id !== item.id).sort(() => Math.random() - 0.5).slice(0, 3);
      const mode = qi % 3;
      if (mode === 1) {
        const { options, correctIndex } = makeOptions(c.meaning, others.map((o) => (o.content as unknown as VerbContent).meaning));
        return { id: `${item.id}-q`, itemId: item.id, prompt: c.base, options, correctIndex };
      }
      if (mode === 2) {
        const { options, correctIndex } = makeOptions(c.base, others.map((o) => (o.content as unknown as VerbContent).base));
        return { id: `${item.id}-q`, itemId: item.id, prompt: c.meaning, promptSub: "¿Qué verbo en inglés es?", options, correctIndex };
      }
      const { options, correctIndex } = makeOptions(c.past, others.map((o) => (o.content as unknown as VerbContent).past));
      return { id: `${item.id}-q`, itemId: item.id, prompt: c.base, promptSub: "¿Cuál es el pasado?", options, correctIndex, explanation: `${c.base} → ${c.past} → ${c.participle}` };
    });
  }
  const quizQuestions = useMemo(() => (quizOpen ? buildQuiz() : []), [quizOpen, quizRun]); // eslint-disable-line react-hooks/exhaustive-deps


  useEffect(() => {
    setLoading(true);
    listVerbs()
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
    return items.filter((item) => {
      if (levelFilter !== "all" && item.jlptLevel !== levelFilter) return false;
      if (!q) return true;
      const c = item.content as unknown as VerbContent;
      return `${c.base} ${c.past} ${c.participle} ${c.meaning}`.toLowerCase().includes(q);
    });
  }, [items, search, levelFilter]);

  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const entries: LessonEntry[] = useMemo(
    () =>
      filtered.map((item) => {
        const c = item.content as unknown as VerbContent;
        return {
          id: item.id,
          front: c.base,
          audioText: c.base,
          meaning: c.meaning,
          extra: `${c.past} · ${c.participle}`,
        };
      }),
    [filtered]
  );

  if (quizOpen) {
    return <QuizMode title={"Quiz de Verbos"} questions={quizQuestions} onExit={() => setQuizOpen(false)} onRestart={() => setQuizRun((r) => r + 1)} />;
  }

  if (studyAt !== null) {
    return (
      <LessonPlayer
        title="Verbos y tiempos"
        entries={entries}
        startIndex={studyAt}
        onExit={() => setStudyAt(null)}
        renderDetails={(entry) => {
          const c = byId.get(entry.id)?.content as unknown as VerbContent | undefined;
          if (!c) return null;
          return (
            <div className="mb-4 space-y-2 animate-enter">
              <div className="rounded-xl border border-border bg-surface shadow-card overflow-hidden">
                <div className="grid grid-cols-[1fr_1fr_1fr] bg-bg-secondary px-3 py-2 text-[11px] font-medium uppercase tracking-wide text-text-secondary">
                  <span>Tiempo</span>
                  <span>I / you / we</span>
                  <span>he / she / it</span>
                </div>
                {tenseRows(c).map((r) => (
                  <div key={r.tense} className="grid grid-cols-[1fr_1fr_1fr] gap-x-2 px-3 py-2 border-t border-border text-[13px]">
                    <span className="text-text-muted">{r.tense}</span>
                    <button
                      type="button"
                      title="Escuchar esta forma"
                      onClick={() => speakJapanese(r.i)}
                      className="text-text-primary font-medium text-left rounded px-1 -mx-1 hover:bg-bg-secondary transition-colors"
                    >
                      {r.i}
                    </button>
                    <span className="text-text-secondary">{r.heSheIt}</span>
                  </div>
                ))}
              </div>
              {c.exampleEn && (
                <div className="rounded-xl border border-border bg-surface shadow-card px-4 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm text-text-primary leading-snug">{c.exampleEn}</p>
                    <p className="text-xs text-text-muted">{c.exampleEs}</p>
                  </div>
                  <AudioButton text={c.exampleEn} />
                </div>
              )}
            </div>
          );
        }}
      />
    );
  }

  return (
    <div>
      <ModuleHeader
        jpMark="went"
        eyebrow="Verbos irregulares · A1–B2"
        title="Verbos y tiempos"
        description="El inglés ordena el tiempo con unas pocas piezas: presente, pasado, perfecto y futuro se arman combinando el verbo con have, be o will. Toca un verbo para ver su tabla completa y estudiarla en sesión."
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <LevelPills levels={LEVEL_FILTERS} value={levelFilter === "all" ? "all" : levelFilter} onChange={setLevelFilter} ariaLabel="Nivel del verbo" />
          <button
            type="button"
            disabled={loading || filtered.length === 0}
            onClick={() => setQuizOpen(true)}
            className="px-4 py-2 rounded-full border border-accent text-accent bg-accent-soft text-xs font-medium transition-all active:scale-95 disabled:opacity-50 ml-auto"
          >
            Quiz
          </button>
            <button
              type="button"
              disabled={loading || filtered.length === 0}
              onClick={() => setStudyAt(0)}
              className="ml-auto px-4 py-2 rounded-full bg-accent hover:bg-accent-hover text-accent-fg text-xs font-medium transition-all active:scale-95 disabled:opacity-50"
            >
              Estudiar verbos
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
              placeholder="Buscar por verbo, pasado o significado…"
              aria-label="Buscar verbo"
              className="w-full border border-border rounded-lg pl-9 pr-3 py-2.5 text-sm bg-surface outline-none focus:border-accent transition-colors"
            />
          </div>
        </div>
        <p className="text-xs text-text-muted mt-3 tabular-nums">
          {loading ? "Cargando…" : `${filtered.length} de ${items.length} verbos irregulares`}
        </p>
      </ModuleHeader>

      {loading ? (
        <PageSkeleton rows={5} />
      ) : filtered.length === 0 ? (
        <p className="text-sm text-text-muted text-center py-8">Sin verbos con ese filtro.</p>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 stagger-children">
          {filtered.map((item, idx) => {
            const c = item.content as unknown as VerbContent;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setStudyAt(idx)}
                aria-label={`Estudiar verbo ${c.base}: ${c.meaning}`}
                className="group relative text-left bg-surface border border-border rounded-xl shadow-card p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-elevated active:scale-[0.98]"
              >
                {favIds.has(item.id) && (
                  <span className="absolute top-2 right-2 text-warning">
                    <IconStar size={12} filled />
                  </span>
                )}
                <span className="block text-lg font-semibold text-text-primary group-hover:text-accent transition-colors leading-snug">
                  {c.base}
                </span>
                <span className="block text-xs text-text-secondary tabular-nums mt-0.5">
                  {c.past} <span className="text-text-muted">·</span> {c.participle}
                </span>
                <span className="block text-xs text-text-muted truncate mt-1">{c.meaning}</span>
                <span className="inline-block mt-2 px-2 py-0.5 rounded-full bg-accent-soft text-accent text-[10px] font-medium uppercase">
                  {item.jlptLevel}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
