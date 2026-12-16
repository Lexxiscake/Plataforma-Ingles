// requireAuth — ARCHITECTURE.md §6
import { RequestHandler } from "express";
import { verifyAccessToken } from "../utils/jwt";

export const requireAuth: RequestHandler = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ error: { code: "TOKEN_INVALID", message: "Token no provisto." } });
  }
  try {
    const payload = verifyAccessToken(header.slice(7));
    (req as any).user = payload;
    next();
  } catch {
    return res.status(401).json({ error: { code: "TOKEN_EXPIRED", message: "Token inválido o expirado." } });
  }
};
