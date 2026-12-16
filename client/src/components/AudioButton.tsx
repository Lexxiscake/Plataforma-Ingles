import { MouseEvent, useState } from "react";
import { IconVolume } from "./Icons";

export function speakJapanese(text: string, rate = 0.92): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window) || !text.trim()) {
    return false;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "en-US";
  // Voz inglesa si el sistema ofrece una (mejor pronunciación que la genérica).
  const englishVoice = window.speechSynthesis.getVoices().find((v) => v.lang?.toLowerCase().startsWith("en"));
  if (englishVoice) utter.voice = englishVoice;
  utter.rate = rate;
  window.speechSynthesis.speak(utter);
  return true;
}

// Audio lento para diseccionar sonidos difíciles antes de memorizarlos.
export function speakSlow(text: string): boolean {
  return speakJapanese(text, 0.55);
}

export function SlowButton({ text, className = "" }: { text?: string | null; className?: string }) {
  if (!text || typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); speakSlow(text); }}
      title="Escuchar lento"
      aria-label="Escuchar lento"
      className={`inline-flex shrink-0 items-center justify-center rounded-md px-2 py-1 text-[11px] font-medium text-text-muted hover:text-text-primary hover:bg-bg-tertiary transition-colors ${className}`}
    >
      Lento
    </button>
  );
}

export function AudioButton({ text, className = "" }: { text?: string | null; className?: string }) {
  const [active, setActive] = useState(false);

  if (!text || typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }

  function handleClick(e: MouseEvent) {
    e.stopPropagation();
    if (!text) return;
    speakJapanese(text);
    setActive(true);
    setTimeout(() => setActive(false), 550);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      title="Escuchar pronunciación"
      aria-label="Escuchar pronunciación"
      className={`inline-flex items-center justify-center rounded-md p-1.5 transition-colors ${
        active
          ? "bg-accent-soft text-accent"
          : "text-text-muted hover:text-text-primary hover:bg-bg-tertiary"
      } ${className}`}
    >
      <IconVolume size={16} />
    </button>
  );
}
