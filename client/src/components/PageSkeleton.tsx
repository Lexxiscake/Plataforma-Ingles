// Skeleton de carga con la MISMA paleta (surface/border/bg-tertiary):
// sustituye los "Cargando..." de texto plano que saltaban el layout al llegar los datos.
export function PageSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div aria-busy="true" className="space-y-3">
      <span className="sr-only">Cargando…</span>
      <div className="h-7 w-44 rounded-md bg-bg-tertiary skeleton-shimmer" />
      <div className="h-4 w-64 max-w-full rounded bg-bg-tertiary/70 skeleton-shimmer" />
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-border bg-surface shadow-card p-4 flex items-center gap-3"
          style={{ opacity: 1 - i * 0.12 }}
        >
          <div className="w-10 h-10 rounded-lg bg-bg-secondary skeleton-shimmer shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-1/3 rounded bg-bg-tertiary skeleton-shimmer" />
            <div className="h-3 w-2/3 rounded bg-bg-tertiary/70 skeleton-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}

// Rejilla de bloques (kana/kanji): misma geometría que el contenido real, cero salto.
export function GridSkeleton({ count = 16, className = "grid-cols-4 sm:grid-cols-8" }: { count?: number; className?: string }) {
  return (
    <div aria-busy="true" className={`grid gap-2 ${className}`}>
      <span className="sr-only">Cargando…</span>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-lg border border-border bg-surface p-3 skeleton-shimmer">
          <div className="h-8 mx-auto w-8 rounded bg-bg-tertiary" />
          <div className="h-3 mx-auto w-6 mt-2 rounded bg-bg-tertiary/70" />
        </div>
      ))}
    </div>
  );
}
