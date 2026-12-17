import { apiFetch } from "./apiClient";

export async function getUserProfile() {
  const res = await apiFetch("/user/profile");
  if (!res.ok) throw new Error("No se pudo cargar el perfil");
  return res.json();
}

export async function updateUserProfile(data: { username?: string; preferences?: Record<string, unknown> }) {
  const res = await apiFetch("/user/profile", {
    method: "PATCH",
    body: JSON.stringify(data),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error?.message ?? "No se pudo actualizar el perfil");
  return body;
}

export async function changeUserPassword(currentPassword: string, newPassword: string) {
  const res = await apiFetch("/user/password", {
    method: "PATCH",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error?.message ?? "No se pudo cambiar la contraseña");
  }
}

export async function exportUserData() {
  const res = await apiFetch("/user/export");
  if (!res.ok) throw new Error("No se pudieron exportar tus datos");
  return res.json();
}

export async function deleteUserAccount(password: string) {
  const res = await apiFetch("/user/account", {
    method: "DELETE",
    body: JSON.stringify({ password }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error?.message ?? "No se pudo borrar la cuenta");
  }
}

export async function getUserStats(range = "30d") {
  const res = await apiFetch(`/user/stats?range=${range}`);
  return res.json();
}

export async function getUserHeatmap(days = 90) {
  const res = await apiFetch(`/user/heatmap?days=${days}`);
  const data = await res.json();
  return data.data as { date: string; itemsStudied: number; xpEarned: number }[];
}
