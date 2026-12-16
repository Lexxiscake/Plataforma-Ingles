import { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { restoreSession } from "../services/authService";

export default function ProtectedRoute() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const bootstrapped = useAuthStore((s) => s.bootstrapped);

  useEffect(() => {
    if (!bootstrapped && !accessToken) {
      restoreSession();
    }
  }, [bootstrapped, accessToken]);

  if (!bootstrapped && !accessToken) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-primary">
        <div className="w-5 h-5 rounded-full border-2 border-border-strong border-t-accent animate-spin" />
      </div>
    );
  }

  if (!accessToken) return <Navigate to="/login" replace />;
  return <Outlet />;
}
