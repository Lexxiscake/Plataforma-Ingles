import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { getUserProfile, updateUserProfile, changeUserPassword, exportUserData, deleteUserAccount } from "../../services/userService";
import { LevelPills } from "../../components/ModuleHeader";

const GOAL_LEVELS = ["a1", "a2", "b1", "b2"] as const;
const DAILY_MINUTES = [5, 10, 20, 30] as const;

export default function Settings() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const clearSession = useAuthStore((s) => s.clearSession);

  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [goalLevel, setGoalLevel] = useState<string>("a1");
  const [dailyMinutes, setDailyMinutes] = useState<number>(10);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [prefsSaved, setPrefsSaved] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [changingPassword, setChangingPassword] = useState(false);

  const [deletePassword, setDeletePassword] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme") as "light" | "dark" | null;
    if (current) setTheme(current);
    getUserProfile()
      .then((profile) => {
        if (profile?.preferences?.goalLevel) setGoalLevel(String(profile.preferences.goalLevel));
        if (profile?.preferences?.dailyMinutes) setDailyMinutes(Number(profile.preferences.dailyMinutes));
      })
      .catch(() => {});
  }, []);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.classList.add("theme-switching");
    document.documentElement.setAttribute("data-theme", next);
    setTimeout(() => document.documentElement.classList.remove("theme-switching"), 380);
    localStorage.setItem("theme", next); // persiste entre sesiones, login/logout y recargas
  }

  async function savePreferences(next: { goalLevel?: string; dailyMinutes?: number }) {
    setSavingPrefs(true);
    setPrefsSaved(false);
    try {
      const updated = await updateUserProfile({
        preferences: {
          ...(user?.preferences ?? {}),
          goalLevel: next.goalLevel ?? goalLevel,
          dailyMinutes: next.dailyMinutes ?? dailyMinutes,
        },
      });
      if (next.goalLevel !== undefined) setGoalLevel(next.goalLevel);
      if (next.dailyMinutes !== undefined) setDailyMinutes(next.dailyMinutes);
      if (user && updated) setUser({ ...user, preferences: updated.preferences });
      setPrefsSaved(true);
      setTimeout(() => setPrefsSaved(false), 2000);
    } catch {
      // best-effort: la preferencia queda aplicada en la UI actual
    } finally {
      setSavingPrefs(false);
    }
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setPasswordMsg(null);
    if (newPassword.length < 8) {
      setPasswordMsg({ ok: false, text: "La nueva contraseña necesita al menos 8 caracteres." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ ok: false, text: "Las contraseñas nuevas no coinciden." });
      return;
    }
    setChangingPassword(true);
    try {
      await changeUserPassword(currentPassword, newPassword);
      setPasswordMsg({ ok: true, text: "Contraseña cambiada correctamente." });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordMsg({ ok: false, text: err instanceof Error ? err.message : "No se pudo cambiar la contraseña." });
    } finally {
      setChangingPassword(false);
    }
  }

  async function handleExport() {
    try {
      const data = await exportUserData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `english-datos-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // sin conexión o sesión: no hay nada que exportar
    }
  }

  async function handleDelete() {
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteUserAccount(deletePassword);
      clearSession();
      navigate("/login", { replace: true });
    } catch (err) {
      setDeleting(false);
      setDeleteError(err instanceof Error ? err.message : "No se pudo borrar la cuenta.");
    }
  }

  const inputCls =
    "w-full border border-border rounded-md px-3 py-2.5 text-sm bg-surface outline-none focus:border-accent transition-colors";

  return (
    <div className="max-w-[560px] space-y-4">
      <h1 className="text-xl font-medium text-text-primary">Configuración</h1>

      <section className="bg-surface border border-border rounded-2xl shadow-card p-5">
        <h2 className="text-sm font-medium text-text-primary mb-1">Apariencia</h2>
        <p className="text-xs text-text-muted mb-3">El tema se mantiene aunque cierres sesión o recargues la página.</p>
        <button
          onClick={toggleTheme}
          className="px-4 py-2.5 min-h-[40px] bg-bg-secondary border border-border hover:border-border-strong rounded-lg text-sm text-text-primary transition-all active:scale-[0.98]"
        >
          Cambiar a tema {theme === "light" ? "oscuro" : "claro"}
        </button>
      </section>

      <section className="bg-surface border border-border rounded-2xl shadow-card p-5">
        <h2 className="text-sm font-medium text-text-primary mb-1">Tu meta de estudio</h2>
        <p className="text-xs text-text-muted mb-3">Nivel objetivo y minutos diarios. El plan de hoy usa tu meta por defecto.</p>
        <p className="text-xs font-medium text-text-secondary mb-1.5">Nivel objetivo (MCER)</p>
        <LevelPills levels={GOAL_LEVELS} value={goalLevel} onChange={(lvl) => void savePreferences({ goalLevel: lvl })} ariaLabel="Nivel objetivo" />
        <p className="text-xs font-medium text-text-secondary mt-4 mb-1.5">Minutos al día</p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Minutos diarios">
          {DAILY_MINUTES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => void savePreferences({ dailyMinutes: m })}
              aria-pressed={dailyMinutes === m}
              className={`px-3.5 py-2.5 min-h-[40px] rounded-full text-xs font-medium border transition-all active:scale-95 tabular-nums ${
                dailyMinutes === m
                  ? "bg-accent text-accent-fg border-accent"
                  : "bg-surface text-text-secondary border-border hover:border-border-strong"
              }`}
            >
              {m} min
            </button>
          ))}
        </div>
        <p className="text-xs mt-2 h-4" aria-live="polite">
          {savingPrefs ? <span className="text-text-muted">Guardando…</span> : prefsSaved ? <span className="text-success">Meta guardada.</span> : null}
        </p>
      </section>

      <section className="bg-surface border border-border rounded-2xl shadow-card p-5">
        <h2 className="text-sm font-medium text-text-primary mb-3">Cambiar contraseña</h2>
        <form onSubmit={handleChangePassword} className="space-y-2.5">
          <label className="block text-xs font-medium text-text-secondary" htmlFor="current-password">Contraseña actual</label>
          <input id="current-password" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required autoComplete="current-password" className={inputCls} />
          <label className="block text-xs font-medium text-text-secondary" htmlFor="new-password">Nueva contraseña</label>
          <input id="new-password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required autoComplete="new-password" className={inputCls} />
          <label className="block text-xs font-medium text-text-secondary" htmlFor="confirm-password">Confirma la nueva</label>
          <input id="confirm-password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required autoComplete="new-password" className={inputCls} />
          {passwordMsg && (
            <p role="alert" className={`text-xs rounded-md px-3 py-2 ${passwordMsg.ok ? "bg-success-soft text-success" : "bg-danger-soft text-danger"}`}>
              {passwordMsg.text}
            </p>
          )}
          <button
            type="submit"
            disabled={changingPassword}
            className="px-4 py-2.5 min-h-[40px] bg-accent hover:bg-accent-hover text-accent-fg rounded-lg text-sm font-medium transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {changingPassword ? "Guardando…" : "Cambiar contraseña"}
          </button>
        </form>
      </section>

      <section className="bg-surface border border-border rounded-2xl shadow-card p-5">
        <h2 className="text-sm font-medium text-text-primary mb-1">Tus datos</h2>
        <p className="text-xs text-text-muted mb-3">Descarga todo tu progreso (perfil, repasos, favoritos, notas, exámenes) en JSON.</p>
        <button
          onClick={handleExport}
          className="px-4 py-2.5 min-h-[40px] bg-bg-secondary border border-border hover:border-border-strong rounded-lg text-sm text-text-primary transition-all active:scale-[0.98]"
        >
          Exportar mis datos (.json)
        </button>
      </section>

      <section className="bg-surface border border-danger/40 rounded-2xl shadow-card p-5">
        <h2 className="text-sm font-medium text-danger mb-1">Borrar cuenta</h2>
        <p className="text-xs text-text-muted mb-3">
          Acción permanente: se eliminan tu progreso, repasos, notas y exámenes. Confirma tu contraseña.
        </p>
        <label className="block text-xs font-medium text-text-secondary mb-1.5" htmlFor="delete-password">Tu contraseña</label>
        <input id="delete-password" type="password" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} autoComplete="current-password" className={inputCls} />
        <label className="flex items-center gap-2 mt-3 text-sm text-text-secondary">
          <input type="checkbox" checked={confirmDelete} onChange={(e) => setConfirmDelete(e.target.checked)} className="accent-[#36557D] w-4 h-4" />
          Entiendo que se borrará todo mi progreso
        </label>
        {deleteError && (
          <p role="alert" className="text-xs text-danger bg-danger-soft rounded-md px-3 py-2 mt-3">{deleteError}</p>
        )}
        <button
          type="button"
          onClick={handleDelete}
          disabled={!confirmDelete || !deletePassword || deleting}
          className="mt-3 px-4 py-2.5 min-h-[40px] bg-danger-soft text-danger border border-danger/40 rounded-lg text-sm font-medium transition-all active:scale-[0.98] disabled:opacity-40"
        >
          {deleting ? "Borrando…" : "Borrar mi cuenta para siempre"}
        </button>
      </section>
    </div>
  );
}
