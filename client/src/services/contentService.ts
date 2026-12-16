import { apiFetch } from "./apiClient";

export interface ContentItem {
  id: string;
  slug: string;
  jlptLevel: string; // nivel CEFR (a1..b2) — nombre heredado del esquema
  module: string;
  type: string;
  content: Record<string, any>;
  difficulty: number;
  status: string;
}

export async function listByModule(path: string, level?: string): Promise<ContentItem[]> {
  const qs = level ? `?level=${level}` : "";
  const res = await apiFetch(`/${path}${qs}`);
  const data = await res.json();
  return data.data;
}

export function listAlphabet(): Promise<ContentItem[]> {
  return listByModule("alphabet");
}

export function listVocabulary(level = "a1"): Promise<ContentItem[]> {
  return listByModule("vocabulary", level);
}

export function listGrammar(level?: string): Promise<ContentItem[]> {
  return listByModule("grammar", level);
}

export function listVerbs(level?: string): Promise<ContentItem[]> {
  return listByModule("verbs", level);
}

export function listIdioms(level?: string): Promise<ContentItem[]> {
  return listByModule("idioms", level);
}
