import { useEffect, useState } from "react";
import { apiFetch } from "../../services/apiClient";
import { submitReview } from "../../services/reviewService";
import { addFavorite, listFavorites, removeFavorite } from "../../services/favoriteService";
import { StudyFlipCard } from "../../components/StudyFlipCard";
import { EmptyState } from "../../components/EmptyState";

const LEVELS = ["a1", "a2", "b1", "b2"] as const;
const MODULES = [
  { value: "vocabulary", label: "Vocabulario" },
  { value: "alphabet", label: "Abecedario" },
  { value: "verb", label: "Verbos y tiempos" },
  { value: "grammar", label: "Gramática" },
  { value: "idiom", label: "Expresiones" },
];

interface DeckItem {
  id: string;
  content: {
    word?: string;
    letter?: string;
    idiom?: string;
    base?: string;
    title?: string;
    meaning?: string;
    explanation?: string;
    name?: string;
    exampleWord?: string;
    categoryLabel?: string;
    past?: string;
    participle?: string;
    exampleEn?: string;
  };
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function Flashcards() {
  const [deck, setDeck] = useState<DeckItem[] | null>(null);
  const [initialTotal, setInitialTotal] = useState(0);
  const [mode, setMode] = useState<"module" | "favorites">("module");
  const [module, setModule] = useState("vocabulary");
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("a1");
  const [revealed, setRevealed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [favIds, setFavIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    listFavorites()
      .then((favs) => setFavIds(new Set(favs.map((f) => f.itemId))))
      .catch(() => {});
  }, []);

  async function loadDeck() {
    setLoading(true);
    try {
      const params = mode === "favorites" ? "favorites=true" : `module=${module}&level=${level}`;
      const res = await apiFetch(`/review/deck?${params}&limit=30`);
      const data = await res.json();
      const shuffled = shuffle<DeckItem>(data.data ?? []);
      setDeck(shuffled);
      setInitialTotal(shuffled.length);
      setRevealed(false);
    } finally {
      setLoading(false);
    }
  }

  async function handleQuality(quality: number) {
    if (!deck || deck.length === 0 || busy) return;
    setBusy(true);
    try {
      await submitReview(deck[0].id, quality);
      setDeck(deck.slice(1));
      setRevealed(false);
    } finally {
      setBusy(false);
    }
  }

  async function toggleFavorite(itemId: string) {
    const next = new Set(favIds);
    if (next.has(itemId)) {
      next.delete(itemId);
      setFavIds(next);
      await removeFavorite(itemId);
    } else {
      next.add(itemId);
      setFavIds(next);
      await addFavorite(itemId);
    }
  }

  if (!deck) {
    return (
      <div className="max-w-[440px] mx-auto">
        <h1 className="text-xl font-medium text-text-primary mb-5">Flashcards</h1>

        <div className="bg-surface border border-border rounded-xl p-5 shadow-card space-y-4">
          <div className="grid grid-cols-2 gap-1.5 bg-bg-secondary p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setMode("module")}
              className={`py-2 rounded-md text-sm font-medium transition-colors ${
                mode === "module" ? "bg-surface text-text-primary shadow-card" : "text-text-secondary"
              }`}
            >
              Por módulo
            </button>
            <button
              type="button"
              onClick={() => setMode("favorites")}
              className={`py-2 rounded-md text-sm font-medium transition-colors ${
                mode === "favorites" ? "bg-surface text-text-primary shadow-card" : "text-text-secondary"
              }`}
            >
              Favoritos ({favIds.size})
            </button>
          </div>

          {mode === "module" && (
            <>
              <div className="grid grid-cols-2 gap-1.5">
                {MODULES.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setModule(m.value)}
                    className={`px-3 py-2 rounded-md text-sm text-left border transition-colors ${
                      module === m.value
                        ? "border-accent bg-accent-soft text-accent font-medium"
                        : "border-border text-text-secondary hover:border-border-strong"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {(module === "vocabulary" || module === "verb" || module === "grammar" || module === "idiom") && (
                <div className="flex gap-1.5">
                  {LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setLevel(lvl)}
                      className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-colors ${
                        level === lvl
                          ? "bg-accent text-accent-fg"
                          : "bg-bg-tertiary text-text-secondary hover:text-text-primary"
                      }`}
                    >
                      {lvl.toUpperCase()}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          <button
            type="button"
            onClick={loadDeck}
            disabled={loading || (mode === "favorites" && favIds.size === 0)}
            className="w-full py-2.5 bg-accent hover:bg-accent-hover text-accent-fg rounded-md text-sm font-medium transition-colors disabled:opacity-50 active:scale-[0.99]"
          >
            {loading ? "Preparando mazo..." : "Comenzar"}
          </button>
        </div>
      </div>
    );
  }

  if (deck.length === 0) {
    return (
      <div className="max-w-[460px] mx-auto mt-6">
        <EmptyState
          title={initialTotal === 0 ? "Sin tarjetas disponibles" : "Sesión completada"}
          description={
            initialTotal === 0
              ? "No hay ítems publicados para esta selección todavía."
              : "Terminaste todas las tarjetas de este mazo."
          }
          action={
            <button
              type="button"
              onClick={() => setDeck(null)}
              className="px-4 py-2 bg-accent hover:bg-accent-hover text-accent-fg rounded-md text-sm font-medium transition-colors"
            >
              Elegir otro mazo
            </button>
          }
        />
      </div>
    );
  }

  const current = deck[0];
  const c = current.content;
  const front = c.word ?? c.letter ?? c.idiom ?? c.base ?? c.title ?? "?";
  const meaning = c.meaning ?? c.explanation;
  const extra = c.base && c.past ? `${c.past} · ${c.participle}` : c.exampleEn;

  const doneCount = Math.max(0, initialTotal - deck.length);
  const pct = initialTotal > 0 ? Math.round((doneCount / initialTotal) * 100) : 0;

  return (
    <div className="max-w-[460px] mx-auto">
      <div className="flex items-center justify-between text-xs text-text-secondary mb-2">
        <button
          type="button"
          onClick={() => setDeck(null)}
          className="hover:text-text-primary transition-colors"
        >
          ← Cambiar mazo
        </button>
        <span className="tabular-nums">{deck.length} restantes</span>
      </div>

      <div className="h-1.5 w-full bg-bg-tertiary rounded-full overflow-hidden mb-5">
        <div
          className="h-full bg-accent rounded-full transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <StudyFlipCard
        key={current.id}
        front={front}
        audioText={c.word ?? c.exampleEn ?? front}
        romaji={c.name ? `se dice: ${c.name}` : c.categoryLabel}
        meaning={meaning}
        extra={extra}
        revealed={revealed}
        onReveal={() => setRevealed(true)}
        onRate={handleQuality}
        isFavorite={favIds.has(current.id)}
        onToggleFavorite={() => toggleFavorite(current.id)}
        busy={busy}
      />
    </div>
  );
}
