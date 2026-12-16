import { eq, and, isNull } from "drizzle-orm";
import { db } from "../database/connection";
import { refreshTokens } from "../database/schema";

export const refreshTokenRepository = {
  create(data: { userId: string; tokenHash: string; expiresAt: Date; deviceInfo?: string }) {
    return db.insert(refreshTokens).values(data).returning().then((r) => r[0]);
  },

  findByHash(tokenHash: string) {
    return db
      .select()
      .from(refreshTokens)
      .where(eq(refreshTokens.tokenHash, tokenHash))
      .then((r) => r[0] ?? null);
  },

  revoke(id: string) {
    return db.update(refreshTokens).set({ revokedAt: new Date() }).where(eq(refreshTokens.id, id));
  },

  revokeAllForUser(userId: string) {
    return db
      .update(refreshTokens)
      .set({ revokedAt: new Date() })
      .where(and(eq(refreshTokens.userId, userId), isNull(refreshTokens.revokedAt)));
  },
};
