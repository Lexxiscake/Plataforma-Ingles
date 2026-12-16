import { useState, FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { register } from "../../services/authService";

export default function Register() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (passwordsMismatch) return;
    setLoading(true);
    try {
      await register(email, username, password);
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
          <p className="text-sm text-text-secondary mt-1">Crea tu cuenta de estudio</p>
        </div>

        <label className="block text-xs font-medium text-text-secondary mb-1.5" htmlFor="username">
          Nombre de usuario
        </label>
        <input
          id="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full border border-border rounded-md px-3 py-2 mb-4 text-sm outline-none focus:border-accent transition-colors"
          required
          minLength={3}
          disabled={loading}
          autoComplete="username"
        />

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

        <label className="block text-xs font-medium text-text-secondary mb-1.5" htmlFor="password">
          Contraseña (mínimo 8 caracteres)
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-border rounded-md px-3 py-2 mb-4 text-sm outline-none focus:border-accent transition-colors"
          required
          minLength={8}
          disabled={loading}
          autoComplete="new-password"
        />

        <label className="block text-xs font-medium text-text-secondary mb-1.5" htmlFor="confirmPassword">
          Confirmar contraseña
        </label>
        <input
          id="confirmPassword"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full border border-border rounded-md px-3 py-2 mb-2 text-sm outline-none focus:border-accent transition-colors"
          required
          disabled={loading}
          autoComplete="new-password"
        />
        {passwordsMismatch && (
          <p className="text-xs text-danger mb-3">Las contraseñas no coinciden.</p>
        )}

        {error && (
          <p role="alert" aria-live="polite" className="text-xs text-danger bg-danger-soft rounded-md px-3 py-2 mt-2 mb-3">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || passwordsMismatch}
          className="w-full bg-accent hover:bg-accent-hover text-accent-fg rounded-md py-2.5 text-sm font-medium transition-colors disabled:opacity-50 mt-3 active:scale-[0.99]"
        >
          {loading ? "Creando cuenta..." : "Crear cuenta"}
        </button>

        <p className="text-xs text-text-secondary mt-5 text-center">
          ¿Ya tienes cuenta?{" "}
          <Link to="/login" className="text-text-primary font-medium underline underline-offset-2">
            Inicia sesión
          </Link>
        </p>
      </form>
    </div>
  );
}
