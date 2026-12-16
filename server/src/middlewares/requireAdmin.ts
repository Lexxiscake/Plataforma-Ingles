// requireAdmin — UX_SPECS_PART3.md: guard de autorización server-side, API.md §10 (FORBIDDEN)
import { RequestHandler } from "express";

export const requireAdmin: RequestHandler = (req, res, next) => {
  const user = (req as any).user;
  if (!user || user.role !== "admin") {
    return res.status(403).json({
      error: { code: "FORBIDDEN", message: "Requiere permisos de administrador." },
    });
  }
  next();
};
