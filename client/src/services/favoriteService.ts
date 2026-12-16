import { apiFetch } from "./apiClient";

export async function listFavorites(): Promise<{ itemId: string }[]> {
  const res = await apiFetch("/favorites");
  const data = await res.json();
  return data.data ?? [];
}

export async function addFavorite(itemId: string) {
  await apiFetch(`/favorites/${itemId}`, { method: "POST" });
}

export async function removeFavorite(itemId: string) {
  await apiFetch(`/favorites/${itemId}`, { method: "DELETE" });
}

export async function getNote(itemId: string): Promise<string> {
  const res = await apiFetch(`/notes/${itemId}`);
  const data = await res.json();
  return data.content ?? "";
}

export async function saveNote(itemId: string, content: string) {
  const res = await apiFetch(`/notes/${itemId}`, {
    method: "PUT",
    body: JSON.stringify({ content }),
  });
  if (!res.ok) throw new Error("No se pudo guardar la nota");
  return res.json();
}
