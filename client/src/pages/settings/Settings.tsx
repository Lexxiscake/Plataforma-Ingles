import { useState, useEffect } from "react";

export default function Settings() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme") as "light" | "dark" | null;
    if (current) setTheme(current);
  }, []);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("theme", next); // persiste entre sesiones, login/logout y recargas
  }

  return (
    <div>
      <h1 className="text-xl font-medium text-text-primary mb-6">Configuración</h1>

      <div className="bg-surface border border-border rounded-lg p-4 mb-4">
        <p className="text-sm font-medium text-text-primary mb-1">Apariencia</p>
        <p className="text-xs text-text-muted mb-2">Se mantiene aunque cierres sesión o recargues la página.</p>
        <button
          onClick={toggleTheme}
          className="mt-1 px-4 py-2 bg-bg-tertiary rounded-md text-sm text-text-primary"
        >
          Cambiar a tema {theme === "light" ? "oscuro" : "claro"}
        </button>
      </div>

      <p className="text-xs text-text-muted">
        Pendiente: cuenta, preferencias de estudio, notificaciones, exportar/importar progreso
        (UX_SPECS_PART1.md §5) — requieren endpoints de <code>/user/*</code> aún no implementados.
      </p>
    </div>
  );
}
