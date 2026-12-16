import { useEffect, useState } from "react";
import { IconCheck, IconStar } from "./Icons";
import { addFavorite, getNote, listFavorites, removeFavorite, saveNote } from "../services/favoriteService";

export function ItemStudyExtras({ itemId }: { itemId: string }) {
  const [isFav, setIsFav] = useState(false);
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);
  const [loadingNote, setLoadingNote] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoadingNote(true);
    Promise.all([listFavorites(), getNote(itemId)])
      .then(([favs, noteText]) => {
        if (cancelled) return;
        setIsFav(favs.some((f) => f.itemId === itemId));
        setNote(noteText);
      })
      .finally(() => {
        if (!cancelled) setLoadingNote(false);
      });
    return () => {
      cancelled = true;
    };
  }, [itemId]);

  async function toggleFavorite() {
    const next = !isFav;
    setIsFav(next);
    if (next) await addFavorite(itemId);
    else await removeFavorite(itemId);
  }

  async function handleSaveNote() {
    await saveNote(itemId, note);
    setSaved(true);
    setTimeout(() => setSaved(false), 1600);
  }

  return (
    <div className="mt-5 pt-4 border-t border-border space-y-3">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={toggleFavorite}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
            isFav
              ? "bg-warning-soft text-warning border-transparent"
              : "border-border text-text-secondary hover:text-text-primary hover:border-border-strong"
          }`}
        >
          <IconStar size={14} filled={isFav} />
          {isFav ? "Guardado en favoritos" : "Guardar en favoritos"}
        </button>

        {saved && (
          <span className="inline-flex items-center gap-1 text-xs text-success">
            <IconCheck size={14} /> Nota guardada
          </span>
        )}
      </div>

      <div>
        <textarea
          rows={2}
          disabled={loadingNote}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onBlur={handleSaveNote}
          placeholder="Nota personal o regla mnemotécnica..."
          className="w-full border border-border rounded-md px-3 py-2 text-xs outline-none focus:border-accent transition-colors resize-none"
        />
      </div>
    </div>
  );
}
