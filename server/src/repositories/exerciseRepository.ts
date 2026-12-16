import { eq, and } from "drizzle-orm";
import { db } from "../database/connection";
import { exercises, exerciseItems, items } from "../database/schema";

export const exerciseRepository = {
  findById(id: string) {
    return db.select().from(exercises).where(eq(exercises.id, id)).then((r) => r[0] ?? null);
  },

  listByModule(module: string) {
    return db.select().from(exercises).where(eq(exercises.module, module));
  },

  // Filtra por nivel del ítem primary vinculado — necesario ahora que hay
  // contenido real en múltiples niveles JLPT (kanji N5-N1, partículas N5).
  async listByModuleAndLevel(module: string, level?: string) {
    const rows = await db
      .select({ exercise: exercises, itemLevel: items.jlptLevel, role: exerciseItems.role })
      .from(exercises)
      .innerJoin(exerciseItems, eq(exerciseItems.exerciseId, exercises.id))
      .innerJoin(items, eq(items.id, exerciseItems.itemId))
      .where(
        level
          ? and(eq(exercises.module, module), eq(exerciseItems.role, "primary"), eq(items.jlptLevel, level))
          : and(eq(exercises.module, module), eq(exerciseItems.role, "primary"))
      );
    // Deduplicar (un exercise solo tiene un primary, pero por seguridad)
    const seen = new Set<string>();
    return rows
      .filter((r) => {
        if (seen.has(r.exercise.id)) return false;
        seen.add(r.exercise.id);
        return true;
      })
      .map((r) => r.exercise);
  },

  findItemsForExercise(exerciseId: string) {
    return db.select().from(exerciseItems).where(eq(exerciseItems.exerciseId, exerciseId));
  },

  async findPrimaryItemId(exerciseId: string): Promise<string | null> {
    const rows = await db.select().from(exerciseItems).where(eq(exerciseItems.exerciseId, exerciseId));
    return rows.find((r) => r.role === "primary")?.itemId ?? null;
  },

  findByItemId(itemId: string) {
    return db.select().from(exerciseItems).where(eq(exerciseItems.itemId, itemId));
  },

  create(data: { module: string; exerciseType: string; config: Record<string, unknown> }) {
    return db.insert(exercises).values(data).returning().then((r) => r[0]);
  },

  addItemToExercise(data: { exerciseId: string; itemId: string; role: "primary" | "context" }) {
    return db.insert(exerciseItems).values(data).returning().then((r) => r[0]);
  },
};
