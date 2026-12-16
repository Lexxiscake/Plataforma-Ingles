import { eq, and, SQL } from "drizzle-orm";
import { db } from "../database/connection";
import { items } from "../database/schema";

interface ItemFilters {
  jlptLevel?: string;
  module?: string;
  status?: string;
}

export const itemRepository = {
  findById(id: string) {
    return db.select().from(items).where(eq(items.id, id)).then((r) => r[0] ?? null);
  },

  findBySlug(slug: string) {
    return db.select().from(items).where(eq(items.slug, slug)).then((r) => r[0] ?? null);
  },

  listByFilters(filters: ItemFilters) {
    const conditions: SQL[] = [];
    if (filters.jlptLevel) conditions.push(eq(items.jlptLevel, filters.jlptLevel));
    if (filters.module) conditions.push(eq(items.module, filters.module));
    conditions.push(eq(items.status, filters.status ?? "published"));
    return db.select().from(items).where(and(...conditions));
  },

  // Administración — sin forzar status=published, admite filtro explícito o ninguno
  listForAdmin(filters: ItemFilters) {
    const conditions: SQL[] = [];
    if (filters.jlptLevel) conditions.push(eq(items.jlptLevel, filters.jlptLevel));
    if (filters.module) conditions.push(eq(items.module, filters.module));
    if (filters.status) conditions.push(eq(items.status, filters.status));
    return conditions.length ? db.select().from(items).where(and(...conditions)) : db.select().from(items);
  },

  create(data: {
    slug: string; jlptLevel: string; module: string; type: string;
    content: Record<string, unknown>; difficulty: number;
  }) {
    // status por defecto 'published' en el schema, pero Admin crea en 'draft' — API.md §10
    return db.insert(items).values({ ...data, status: "draft" }).returning().then((r) => r[0]);
  },

  update(id: string, data: Partial<typeof items.$inferInsert>) {
    return db.update(items).set(data).where(eq(items.id, id)).returning().then((r) => r[0]);
  },

  setStatus(id: string, status: "draft" | "published" | "archived") {
    return db.update(items).set({ status }).where(eq(items.id, id)).returning().then((r) => r[0]);
  },
};
