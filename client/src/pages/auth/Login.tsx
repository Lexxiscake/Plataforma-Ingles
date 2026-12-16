import { useState, FormEvent, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login, restoreSession } from "../../services/authService";
import { useAuthStore } from "../../store/authStore";

export default function Login() {
  const navigate = useNavigate();
  const accessToken = useAuthStore((s) => s.accessToken);
  const bootstrapped = useAuthStore((s) => s.bootstrapped);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (accessToken) {
      navigate("/", { replace: true });
      return;
    }
    if (!bootstrapped) {
      restoreSession().then((ok) => {
        if (ok) navigate("/", { replace: true });
      });
    }
  }, [accessToken, bootstrapped, navigate]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-primary px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[380px] bg-surface border border-border rounded-xl shadow-card p-7 animate-enter"
      >
        <div className="mb-6">
          <h1 className="text-xl font-medium text-text-primary flex items-baseline gap-2">
            <span className="font-semibold">Aa</span>
            <span>English</span>
          </h1>
          <p className="text-sm text-text-secondary mt-1">Inicia sesión para continuar</p>
        </div>

        <label className="block text-xs font-medium text-text-secondary mb-1.5" htmlFor="email">
          Correo electrónico
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border border-border rounded-md px-3 py-2 mb-4 text-sm outline-none focus:border-accent transition-colors"
          required
          disabled={loading}
          autoComplete="email"
        />

        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-medium text-text-secondary" htmlFor="password">
            Contraseña
          </label>
          <button
            type="button"
            onClick={() => setShowPass((v) => !v)}
            className="text-xs text-text-muted hover:text-text-primary transition-colors"
          >
            {showPass ? "Ocultar" : "Mostrar"}
          </button>
        </div>
        <input
          id="password"
          type={showPass ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-border rounded-md px-3 py-2 mb-4 text-sm outline-none focus:border-accent transition-colors"
          required
          disabled={loading}
          autoComplete="current-password"
        />

        {error && (
          <p role="alert" aria-live="polite" className="text-xs text-danger bg-danger-soft rounded-md px-3 py-2 mb-4">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-accent hover:bg-accent-hover text-accent-fg rounded-md py-2.5 text-sm font-medium transition-colors disabled:opacity-50 active:scale-[0.99]"
        >
          {loading ? "Ingresando..." : "Iniciar sesión"}
        </button>

        <p className="text-xs text-text-secondary mt-5 text-center">
          ¿No tienes cuenta?{" "}
          <Link to="/register" className="text-text-primary font-medium underline underline-offset-2">
            Crear cuenta
          </Link>
        </p>
      </form>
    </div>
  );
}
