import { useEffect, useState } from "react";

// Aviso de instalación PWA: aparece solo si el navegador ofrece instalar
// (beforeinstallprompt) y el usuario no lo descartó antes.
export function InstallPrompt() {
  const [deferred, setDeferred] = useState<any>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches;
    const dismissed = localStorage.getItem("pwa-install-dismissed") === "1";
    if (standalone || dismissed) return;
    function onPrompt(e: any) {
      e.preventDefault();
      setDeferred(e);
      setVisible(true);
    }
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!visible || !deferred) return null;

  async function install() {
    try {
      await deferred.prompt();
      await deferred.userChoice;
    } catch { /* el navegador decidió */ }
    setVisible(false);
  }

  function dismiss() {
    localStorage.setItem("pwa-install-dismissed", "1");
    setVisible(false);
  }

  return (
    <div className="fixed bottom-4 inset-x-4 sm:left-auto sm:right-4 sm:max-w-[360px] z-40 bg-surface border border-border rounded-2xl shadow-elevated p-4 animate-enter" role="region" aria-label="Instalar aplicación">
      <p className="text-sm font-medium text-text-primary mb-1">Instala la app en tu móvil</p>
      <p className="text-xs text-text-secondary leading-relaxed mb-3">
        Acceso directo a pantalla completa y más fluidez, también sin conexión para lo ya cargado.
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={install}
          className="flex-1 py-2 rounded-lg bg-accent hover:bg-accent-hover text-accent-fg text-sm font-medium transition-all active:scale-[0.98]"
        >
          Instalar
        </button>
        <button
          type="button"
          onClick={dismiss}
          className="px-3.5 py-2 rounded-lg border border-border text-sm text-text-secondary hover:border-border-strong transition-all active:scale-[0.98]"
        >
          Ahora no
        </button>
      </div>
    </div>
  );
}
