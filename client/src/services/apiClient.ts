// Cliente base de API — API.md §1. Maneja Authorization header y refresh automático en 401.
// Por defecto ruta relativa (mismo origen): funciona igual desde la Pi, otro equipo de la LAN
// o un dominio público; VITE_API_URL solo se usa en desarrollo separado puerto 5173<>4000.
import { useAuthStore } from "../store/authStore";

export const API_URL = import.meta.env.VITE_API_URL ?? "/api/v1";
const HEALTH_URL = API_URL.replace(/\/api\/v1$/, "") + "/health";

export async function checkHealth(): Promise<{ status: string }> {
  const res = await fetch(HEALTH_URL);
  if (!res.ok) throw new Error("Health check failed");
  return res.json();
}

// Refresh de "vuelo único": si diez peticiones reciben 401 a la vez, solo la primera
// renueva el token (el refresh rota en cada uso — las demás reutilizarían un token ya
// revocado y el servidor cerraría todas las sesiones por detección de reuso).
let refreshInFlight: Promise<string | null> | null = null;

export function tryRefresh(): Promise<string | null> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const res = await fetch(`${API_URL}/auth/refresh`, {
          method: "POST",
          credentials: "include", // envía la cookie httpOnly de refresh
        });
        if (!res.ok) return null;
        const data = await res.json();
        useAuthStore.getState().setAccessToken(data.accessToken);
        return data.accessToken as string;
      } catch {
        return null;
      } finally {
        refreshInFlight = null;
      }
    })();
  }
  return refreshInFlight;
}

export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = useAuthStore.getState().accessToken;

  const doFetch = (accessToken: string | null) =>
    fetch(`${API_URL}${path}`, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...options.headers,
      },
    });

  let res = await doFetch(token);

  // Access token expirado — intenta refresh una vez, según API.md §11 TOKEN_EXPIRED
  if (res.status === 401) {
    const newToken = await tryRefresh();
    if (newToken) {
      res = await doFetch(newToken);
    } else {
      useAuthStore.getState().clearSession();
    }
  }

  return res;
}
