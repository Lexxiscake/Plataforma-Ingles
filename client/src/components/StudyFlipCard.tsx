import { useEffect } from "react";
import { AudioButton } from "./AudioButton";
import { IconStar } from "./Icons";

interface StudyFlipCardProps {
  front: string;
  audioText?: string;
  romaji?: string | null;
  meaning?: string | null;
  extra?: string | null;
  noteHint?: string | null;
  revealed: boolean;
  onReveal: () => void;
  onRate: (quality: number) => void;
  onPostpone?: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  busy?: boolean;
}

export function StudyFlipCard({
  front,
  audioText,
  romaji,
  meaning,
  extra,
  noteHint,
  revealed,
  onReveal,
  onRate,
  onPostpone,
  isFavorite,
  onToggleFavorite,
  busy = false,
}: StudyFlipCardProps) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (busy) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space" || e.key === "Enter") {
        if (!revealed) {
          e.preventDefault();
          onReveal();
        }
      } else if (revealed) {
        if (e.key === "1") onRate(0);
        else if (e.key === "2") onRate(3);
        else if (e.key === "3") onRate(5);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [revealed, busy, onReveal, onRate]);

  return (
    <div>
      <div className="flip-scene">
        <div
          onClick={() => {
            if (!revealed) onReveal();
          }}
          className={`flip-card min-h-[260px] ${revealed ? "is-flipped" : "cursor-pointer"}`}
        >
          {/* Frente */}
          <div className="flip-face absolute inset-0 overflow-hidden bg-surface border border-border rounded-xl shadow-card p-8 flex flex-col items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center text-[210px] leading-none font-jp text-accent opacity-[0.05] select-none pointer-events-none"
            >
              {front}
            </span>
            <div className="absolute top-3.5 right-3.5 flex items-center gap-1">
              <AudioButton text={audioText ?? front} />
              {onToggleFavorite && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite();
                  }}
                  title={isFavorite ? "Quitar de favoritos" : "Guardar en favoritos"}
                  aria-label={isFavorite ? "Quitar de favoritos" : "Guardar en favoritos"}
                  className={`p-1.5 rounded-md transition-colors ${
                    isFavorite ? "text-warning bg-warning-soft" : "text-text-muted hover:text-text-primary hover:bg-bg-tertiary"
                  }`}
                >
                  <IconStar size={16} filled={!!isFavorite} />
                </button>
              )}
            </div>

            <p className="relative text-6xl sm:text-7xl font-jp text-text-primary select-none">{front}</p>
            <p className="text-xs text-text-muted mt-6 flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded border border-border bg-bg-secondary text-[10px] font-medium text-text-secondary">Espacio</kbd>
              <span>o haz clic para voltear · di la respuesta en voz alta antes</span>
            </p>
          </div>

          {/* Reverso */}
          <div className="flip-face flip-face-back min-h-[260px] bg-surface border border-border rounded-xl shadow-card p-8 flex flex-col items-center justify-center text-center">
            <div className="absolute top-3.5 right-3.5 flex items-center gap-1">
              <AudioButton text={audioText ?? front} />
              {onToggleFavorite && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite();
                  }}
                  title={isFavorite ? "Quitar de favoritos" : "Guardar en favoritos"}
                  aria-label={isFavorite ? "Quitar de favoritos" : "Guardar en favoritos"}
                  className={`p-1.5 rounded-md transition-colors ${
                    isFavorite ? "text-warning bg-warning-soft" : "text-text-muted hover:text-text-primary hover:bg-bg-tertiary"
                  }`}
                >
                  <IconStar size={16} filled={!!isFavorite} />
                </button>
              )}
            </div>

            <p className="text-3xl font-jp text-text-primary mb-2">{front}</p>
            {romaji && (
              <p className="inline-block px-2.5 py-1 rounded-full bg-bg-secondary text-sm text-text-secondary mb-2">{romaji}</p>
            )}
            <p className="text-lg font-medium text-text-primary mb-2">
              {meaning || "Sin significado registrado"}
            </p>
            {extra && <p className="text-xs text-text-secondary">{extra}</p>}
            {noteHint && <p className="text-xs text-warning mt-2">{noteHint}</p>}
          </div>
        </div>
      </div>

      {/* Acciones bajo la tarjeta */}
      <div className="mt-4 min-h-[44px] flex items-center justify-center">
        {!revealed ? (
          <button
            type="button"
            onClick={onReveal}
            className="w-full py-2.5 bg-accent hover:bg-accent-hover text-accent-fg rounded-md text-sm font-medium transition-colors active:scale-[0.99]"
          >
            Ver respuesta
          </button>
        ) : (
          <div className="w-full space-y-2 animate-enter">
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => onRate(0)}
                className="py-2.5 px-3 rounded-md bg-danger-soft text-danger text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 active:scale-[0.98]"
              >
                1 · No recordé
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onRate(3)}
                className="py-2.5 px-3 rounded-md bg-warning-soft text-warning text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 active:scale-[0.98]"
              >
                2 · Difícil
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onRate(5)}
                className="py-2.5 px-3 rounded-md bg-success-soft text-success text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 active:scale-[0.98]"
              >
                3 · Fácil
              </button>
            </div>
            {onPostpone && (
              <button
                type="button"
                disabled={busy}
                onClick={onPostpone}
                className="w-full py-1.5 text-xs text-text-muted hover:text-text-secondary transition-colors"
              >
                Posponer 1 hora
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
