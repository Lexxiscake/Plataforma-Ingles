// Generación y hash de refresh tokens — DATABASE_ADDENDUM_v1.1.md §3
// El token en claro solo vive en la cookie httpOnly del cliente; en DB se guarda el hash.
import { randomBytes, createHash } from "crypto";

export function generateRefreshToken(): string {
  return randomBytes(48).toString("hex");
}

export function hashRefreshToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}
