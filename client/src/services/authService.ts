import { API_URL, apiFetch, tryRefresh } from "./apiClient";
import { useAuthStore } from "../store/authStore";

export async function register(email: string, username: string, password: string) {
  const res = await apiFetch("/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, username, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message ?? "Error al registrarse");
  useAuthStore.getState().setSession(data.user, data.accessToken);
  return data;
}

export async function login(email: string, password: string) {
  const res = await apiFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message ?? "Error al iniciar sesión");
  useAuthStore.getState().setSession(data.user, data.accessToken);
  return data;
}

export async function restoreSession(): Promise<boolean> {
  try {
    const accessToken = await tryRefresh();
    if (!accessToken) {
      useAuthStore.getState().clearSession();
      return false;
    }

    const profileRes = await fetch(`${API_URL}/user/profile`, {
      credentials: "include",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!profileRes.ok) {
      useAuthStore.getState().clearSession();
      return false;
    }
    const user = await profileRes.json();
    useAuthStore.getState().setSession(user, accessToken);
    return true;
  } catch {
    useAuthStore.getState().clearSession();
    return false;
  }
}

export async function logout() {
  try {
    await apiFetch("/auth/logout", { method: "POST" });
  } finally {
    useAuthStore.getState().clearSession();
  }
}
