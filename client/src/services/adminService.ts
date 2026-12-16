import { apiFetch } from "./apiClient";

export async function listAdminContent() {
  const res = await apiFetch("/admin/content");
  if (!res.ok) throw new Error("Sin permisos de administrador");
  const data = await res.json();
  return data.data;
}

export async function createAdminContent(payload: {
  jlptLevel: string;
  module: string;
  type: string;
  content: Record<string, unknown>;
  difficulty: number;
  slugSeed: string;
}) {
  const res = await apiFetch("/admin/content", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message ?? "No se pudo crear el ítem");
  return data;
}

export async function publishContent(id: string) {
  const res = await apiFetch(`/admin/content/${id}/publish`, { method: "POST" });
  return res.json();
}

export async function archiveContent(id: string) {
  const res = await apiFetch(`/admin/content/${id}/archive`, { method: "POST" });
  return res.json();
}
