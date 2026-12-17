import { ReactNode } from "react";

// Cabecera compartida de los módulos de estudio: marca JP gigante de fondo
// (color acento al 8 %, solo decoración), título, descripción y controles.
export function ModuleHeader({
  jpMark,
  eyebrow,
  title,
  description,
  children,
}: {
  jpMark: string;
  eyebrow?: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <header className="relative overflow-hidden rounded-2xl border border-border bg-surface shadow-card px-5 py-5 sm:px-6 mb-5">
      <span
        aria-hidden="true"
        className="absolute -right-3 -bottom-8 text-[124px] leading-none font-jp font-semibold text-accent opacity-[0.08] select-none pointer-events-none"
      >
        {jpMark}
      </span>
      <div className="relative">
        {eyebrow && (
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-text-muted mb-1">{eyebrow}</p>
        )}
        <h1 className="text-2xl font-medium text-text-primary">{title}</h1>
        <p className="text-sm text-text-secondary mt-1 max-w-[560px] leading-relaxed">{description}</p>
        {children && <div className="mt-4">{children}</div>}
      </div>
    </header>
  );
}

// Selector de nivel MCER reutilizable (A1…B2) con píldoras.
export function LevelPills({
  levels,
  value,
  onChange,
  ariaLabel = "Nivel MCER",
}: {
  levels: readonly string[];
  value: string;
  onChange: (level: string) => void;
  ariaLabel?: string;
}) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label={ariaLabel}>
      {levels.map((lvl) => (
        <button
          key={lvl}
          type="button"
          onClick={() => onChange(lvl)}
          aria-pressed={value === lvl}
          className={`px-3.5 py-2.5 min-h-[40px] rounded-full text-xs font-medium border transition-all duration-150 active:scale-95 ${
            value === lvl
              ? "bg-accent text-accent-fg border-accent shadow-card"
              : "bg-surface text-text-secondary border-border hover:border-border-strong hover:text-text-primary"
          }`}
        >
          {lvl === "all" ? "Todos" : lvl.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
