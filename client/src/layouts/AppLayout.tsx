import { ReactNode, Suspense, useEffect, useState } from "react";
import { prefetchRoute } from "../router/lazyPages";
import { InstallPrompt } from "../components/InstallPrompt";
import { PageSkeleton } from "../components/PageSkeleton";
import { Outlet, useNavigate, Link, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { logout } from "../services/authService";
import { getUserProfile } from "../services/userService";
import { getPendingCount } from "../services/reviewService";
import {
  IconBarChart,
  IconBook,
  IconCalendar,
  IconCards,
  IconCheckSquare,
  IconFileText,
  IconHome,
  IconLogOut,
  IconMenu,
  IconMoon,
  IconRepeat,
  IconSettings,
  IconShield,
  IconSun,
  IconUser,
  IconX,
} from "../components/Icons";

interface NavItem {
  path: string;
  label: string;
  icon: ReactNode;
  badge?: number;
}

export default function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const current = document.documentElement.getAttribute("data-theme");
    return current === "dark" ? "dark" : "light";
  });

  useEffect(() => {
    if (!user?.role) {
      getUserProfile()
        .then((profile) => setUser(profile))
        .catch(() => {});
    }
  }, [user?.role, setUser]);

  useEffect(() => {
    getPendingCount()
      .then((count) => setPendingCount(count))
      .catch(() => {});
  }, [location.pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Drawer móvil: bloquea el scroll del fondo y cierra con Escape.
  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.classList.add("theme-switching");
    document.documentElement.setAttribute("data-theme", next);
    setTimeout(() => document.documentElement.classList.remove("theme-switching"), 380);
    localStorage.setItem("theme", next);
  }

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  const mainNav: NavItem[] = [
    { path: "/", label: "Inicio", icon: <IconHome size={16} /> },
    { path: "/daily-plan", label: "Plan de hoy", icon: <IconCalendar size={16} /> },
    { path: "/review", label: "Repaso", icon: <IconRepeat size={16} />, badge: pendingCount > 0 ? pendingCount : undefined },
    { path: "/flashcards", label: "Flashcards", icon: <IconCards size={16} /> },
  ];

  const moduleNav: NavItem[] = [
    { path: "/alphabet", label: "Abecedario", icon: <span className="text-[11px] font-bold w-4 text-center tracking-tighter">Aa</span> },
    { path: "/vocabulary", label: "Vocabulario", icon: <IconBook size={16} /> },
    { path: "/verbs", label: "Verbos y tiempos", icon: <span className="text-[10px] font-bold w-4 text-center tracking-tighter">go</span> },
    { path: "/grammar", label: "Gramática", icon: <span className="text-xs font-bold w-4 text-center">be</span> },
    { path: "/idioms", label: "Expresiones", icon: <span className="text-xs font-bold w-4 text-center">Hi!</span> },
    { path: "/tips", label: "Tips para aprender", icon: <span className="text-xs w-4 text-center">★</span> },
  ];

  const practiceNav: NavItem[] = [
    { path: "/listening", label: "Escuchar", icon: <span className="text-xs w-4 text-center">▶</span> },
    { path: "/reading", label: "Lecturas", icon: <span className="text-xs w-4 text-center">≡</span> },
    { path: "/writing", label: "Escribir", icon: <span className="text-xs w-4 text-center">✎</span> },
    { path: "/exercises", label: "Ejercicios", icon: <IconCheckSquare size={16} /> },
    { path: "/exams", label: "Exámenes", icon: <IconFileText size={16} /> },
  ];

  const mobileNav: NavItem[] = [
    { path: "/", label: "Inicio", icon: <IconHome size={20} /> },
    { path: "/listening", label: "Escuchar", icon: <span className="text-sm leading-none">▶</span> },
    { path: "/review", label: "Repaso", icon: <IconRepeat size={20} />, badge: pendingCount > 0 ? pendingCount : undefined },
    { path: "/reading", label: "Lecturas", icon: <IconBook size={20} /> },
    { path: "/profile", label: "Perfil", icon: <IconUser size={20} /> },
  ];

  const accountNav: NavItem[] = [
    { path: "/stats", label: "Progreso", icon: <IconBarChart size={16} /> },
    { path: "/profile", label: "Perfil", icon: <IconUser size={16} /> },
    { path: "/settings", label: "Ajustes", icon: <IconSettings size={16} /> },
    ...(user?.role === "admin"
      ? [{ path: "/admin", label: "Admin", icon: <IconShield size={16} /> }]
      : []),
  ];

  function renderLinks(items: NavItem[]) {
    return items.map((item) => {
      const active =
        item.path === "/"
          ? location.pathname === "/"
          : location.pathname.startsWith(item.path);
      return (
        <Link
          key={item.path}
          to={item.path}
          aria-current={active ? "page" : undefined}
          onMouseEnter={() => prefetchRoute(item.path)}
          onFocus={() => prefetchRoute(item.path)}
          className={`group flex items-center justify-between px-2.5 py-2.5 min-h-[42px] rounded-md text-[13.5px] transition-[background-color,color,transform] duration-150 active:scale-[0.985] ${
            active
              ? "bg-surface text-text-primary font-medium shadow-card border border-border"
              : "text-text-secondary hover:text-text-primary hover:bg-bg-tertiary/60 border border-transparent"
          }`}
        >
          <span className="flex items-center gap-2.5">
            <span className={active ? "text-accent" : "text-text-muted group-hover:text-text-secondary transition-colors"}>
              {item.icon}
            </span>
            <span>{item.label}</span>
          </span>
          {item.badge !== undefined && (
            <span className="text-[11px] font-medium px-1.5 py-0.5 rounded-full bg-accent-soft text-accent tabular-nums">
              {item.badge}
            </span>
          )}
        </Link>
      );
    });
  }

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-2 mb-5">
        <Link to="/" className="flex items-baseline gap-2">
          <span className="text-lg font-semibold text-text-primary tracking-tight">Aa</span>
          <span className="text-sm font-medium text-text-secondary">English</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="md:hidden p-1.5 rounded-md text-text-muted hover:text-text-primary"
          aria-label="Cerrar menú"
        >
          <IconX size={18} />
        </button>
      </div>

      <nav className="flex-1 flex flex-col gap-0.5 overflow-y-auto pr-1">
        {renderLinks(mainNav)}
        <div className="my-2.5 border-t border-border" />
        {renderLinks(moduleNav)}
        <div className="my-2.5 border-t border-border" />
        {renderLinks(practiceNav)}
      </nav>

      <div className="pt-3 mt-3 border-t border-border flex flex-col gap-0.5">
        {renderLinks(accountNav)}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-bg-primary text-text-primary">
      {/* Sidebar escritorio */}
      <aside className="hidden md:flex w-[228px] shrink-0 bg-bg-secondary border-r border-border flex-col p-3.5 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Drawer móvil */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden bg-black/35 animate-modal-backdrop"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-[252px] h-full bg-bg-secondary border-r border-border p-4 animate-drawer"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0">
        <header className="h-[54px] shrink-0 border-b border-border bg-bg-primary sticky top-0 z-20 flex items-center justify-between md:justify-end px-4 sm:px-6 gap-2">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="md:hidden p-2.5 -ml-1 min-h-[42px] min-w-[42px] flex items-center justify-center rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-tertiary transition-colors active:scale-95"
            aria-label="Abrir menú"
          >
            <IconMenu size={20} />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              title={theme === "light" ? "Tema oscuro" : "Tema claro"}
              aria-label="Cambiar tema"
              className="p-2 rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-tertiary transition-colors"
            >
              {theme === "light" ? <IconMoon size={16} /> : <IconSun size={16} />}
            </button>

            <Link
              to="/profile"
              className="px-2.5 py-1.5 rounded-md text-sm text-text-secondary hover:text-text-primary hover:bg-bg-tertiary transition-colors"
            >
              {user?.username ?? "Cuenta"}
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              className="p-2 rounded-md text-text-muted hover:text-danger hover:bg-danger-soft transition-colors"
            >
              <IconLogOut size={16} />
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-7 max-w-[1040px] w-full mx-auto">
          <div key={location.pathname} className="animate-enter">
            <Suspense fallback={<PageSkeleton rows={5} />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>
      {/* Barra de navegación móvil (estilo Duolingo) */}
      <nav className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-surface border-t border-border" aria-label="Navegación principal">
        <div className="grid grid-cols-5">
          {mobileNav.map((item) => {
            const active = item.path === "/" ? location.pathname === "/" : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                aria-current={active ? "page" : undefined}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-2.5 min-h-[56px] text-[10px] font-medium transition-colors ${
                  active ? "text-accent" : "text-text-muted"
                }`}
              >
                <span className="relative">
                  {item.icon}
                  {item.badge !== undefined && (
                    <span className="absolute -top-1.5 -right-3 min-w-[16px] h-4 px-0.5 rounded-full bg-accent text-accent-fg text-[9px] font-bold flex items-center justify-center tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </span>
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
      <InstallPrompt />
    </div>
  );
}
