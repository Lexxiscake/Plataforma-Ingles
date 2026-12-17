// Lectura pública + administración de contenido — ARCHITECTURE.md §1
import { itemRepository } from "../repositories/itemRepository";
import { exerciseRepository } from "../repositories/exerciseRepository";
import { AppError } from "../utils/AppError";

function slugify(module: string, seed: string): string {
  const base = seed
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // quita acentos
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `${module}-${base}`.slice(0, 60);
}

export const contentService = {
  list(module: string, jlptLevel?: string) {
    return itemRepository.listByFilters({ module, jlptLevel });
  },

  listSearch(module: string, opts: { level?: string; q?: string; page?: number; limit?: number }) {
    return itemRepository.listSearch({ module, jlptLevel: opts.level, q: opts.q, page: opts.page, limit: opts.limit });
  },

  async getById(id: string) {
    const item = await itemRepository.findById(id);
    if (!item) throw new AppError(404, "NOT_FOUND", "Ítem no encontrado.");
    return item;
  },

  // ── Administración — API.md §10 ──
  listForAdmin(filters: { jlptLevel?: string; module?: string; status?: string }) {
    return itemRepository.listForAdmin(filters);
  },

  async createDraft(data: {
    jlptLevel: string; module: string; type: string;
    content: Record<string, unknown>; difficulty: number; slugSeed: string;
  }) {
    const slug = slugify(data.module, data.slugSeed);
    const existing = await itemRepository.findBySlug(slug);
    if (existing) {
      throw new AppError(409, "VALIDATION_ERROR", `Ya existe un ítem con el slug "${slug}".`);
    }
    return itemRepository.create({
      slug, jlptLevel: data.jlptLevel, module: data.module, type: data.type,
      content: data.content, difficulty: data.difficulty,
    });
  },

  async update(id: string, data: Partial<{ content: Record<string, unknown>; difficulty: number }>) {
    const item = await itemRepository.findById(id);
    if (!item) throw new AppError(404, "NOT_FOUND", "Ítem no encontrado.");
    return itemRepository.update(id, data);
  },

  async publish(id: string) {
    const item = await itemRepository.findById(id);
    if (!item) throw new AppError(404, "NOT_FOUND", "Ítem no encontrado.");
    // UX_SPECS_PART3.md §17: validación pedagógica antes de publicar. Se aplica
    // aquí solo la regla verificable genéricamente (contenido no vacío); las reglas
    // específicas por tipo (ON/KUN de kanji, etc.) quedan como TODO — requieren
    // conocer la forma exacta por `type`, definida en CONTENT_STRUCTURE.md, que
    // aún no está modelada como validación programática (Fase 9).
    if (!item.content || Object.keys(item.content as object).length === 0) {
      throw new AppError(422, "VALIDATION_ERROR", "El ítem no tiene contenido, no puede publicarse.");
    }
    return itemRepository.setStatus(id, "published");
  },

  async archive(id: string) {
    const item = await itemRepository.findById(id);
    if (!item) throw new AppError(404, "NOT_FOUND", "Ítem no encontrado.");
    // Archivado no destructivo — DATABASE.md §5, preserva integridad referencial
    const usedIn = await exerciseRepository.findByItemId(id);
    const archived = await itemRepository.setStatus(id, "archived");
    return { item: archived, warning: usedIn.length > 0 ? `Este ítem aparece en ${usedIn.length} ejercicio(s) activos.` : null };
  },
};
