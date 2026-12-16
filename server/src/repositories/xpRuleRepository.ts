import { eq } from "drizzle-orm";
import { db } from "../database/connection";
import { xpRules } from "../database/schema";

export const xpRuleRepository = {
  findByActionCode(actionCode: string) {
    return db.select().from(xpRules).where(eq(xpRules.actionCode, actionCode)).then((r) => r[0] ?? null);
  },
};
