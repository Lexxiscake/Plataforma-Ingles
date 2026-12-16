import { useEffect, useState } from "react";
import { PageSkeleton } from "../components/PageSkeleton";
import { Link } from "react-router-dom";
import { getPendingQueue, postponeReview, submitReview, PendingReviewEntry } from "../services/reviewService";
import { StudyFlipCard } from "../components/StudyFlipCard";
import { EmptyState } from "../components/EmptyState";

function frontOf(entry: PendingReviewEntry): string {
  const c = entry.content;
  return c.word ?? c.letter ?? c.idiom ?? c.base ?? c.title ?? "?";
}

function backOf(entry: PendingReviewEntry): { romaji?: string; meaning?: string; extra?: string } {
  const c = entry.content;
  return {
    romaji: c.name ? `se dice: ${c.name}` : c.categoryLabel,
    meaning: c.meaning ?? c.explanation,
    extra: c.base && c.past ? `${c.past} · ${c.participle}` : c.exampleEn,
  };
}

export default function Review() {
  const [queue, setQueue] = useState<PendingReviewEntry[]>([]);
  const [initialTotal, setInitialTotal] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  async function loadQueue() {
    setLoading(true);
    const q = await getPendingQueue();
    setQueue(q);
    setInitialTotal(q.length);
    setRevealed(false);
    setLoading(false);
  }

  useEffect(() => {
    loadQueue();
  }, []);

  async function handleQuality(quality: number) {
    if (queue.length === 0 || busy) return;
    setBusy(true);
    try {
      await submitReview(queue[0].itemId, quality);
      setQueue((q) => q.slice(1));
      setRevealed(false);
    } finally {
      setBusy(false);
    }
  }

  async function handlePostpone() {
    if (queue.length === 0 || busy) return;
    setBusy(true);
    try {
      await postponeReview(queue[0].itemId);
      setQueue((q) => q.slice(1));
      setRevealed(false);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <PageSkeleton rows={4} />;

  if (queue.length === 0) {
    return (
      <div className="max-w-[460px] mx-auto mt-6">
        <EmptyState
          title="Repasos al día"
          description="No tienes tarjetas pendientes por ahora. Puedes practicar libremente con flashcards."
          action={
            <div className="flex justify-center gap-2">
              <Link
                to="/flashcards"
                className="px-4 py-2 bg-accent hover:bg-accent-hover text-accent-fg rounded-md text-sm font-medium transition-colors"
              >
                Abrir flashcards
              </Link>
              <Link
                to="/"
                className="px-4 py-2 bg-bg-tertiary text-text-primary rounded-md text-sm transition-colors"
              >
                Volver al inicio
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  const current = queue[0];
  const front = frontOf(current);
  const back = backOf(current);
  const doneCount = Math.max(0, initialTotal - queue.length);
  const pct = initialTotal > 0 ? Math.round((doneCount / initialTotal) * 100) : 0;

  return (
    <div className="max-w-[460px] mx-auto">
      <div className="flex items-center justify-between text-xs text-text-secondary mb-2">
        <span>Repaso</span>
        <span className="tabular-nums">{queue.length} restantes</span>
      </div>
      <div className="h-1.5 w-full bg-bg-tertiary rounded-full overflow-hidden mb-5">
        <div
          className="h-full bg-accent rounded-full transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <StudyFlipCard
        key={current.itemId}
        front={front}
        audioText={current.content.word ?? current.content.exampleEn ?? front}
        romaji={back.romaji}
        meaning={back.meaning}
        extra={back.extra}
        revealed={revealed}
        onReveal={() => setRevealed(true)}
        onRate={handleQuality}
        onPostpone={handlePostpone}
        busy={busy}
      />
    </div>
  );
}
