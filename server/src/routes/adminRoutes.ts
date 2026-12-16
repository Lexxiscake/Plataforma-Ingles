// /admin/* — API.md §10. Todas las rutas requieren rol admin (requireAdmin).
import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import { requireAdmin } from "../middlewares/requireAdmin";
import { validate } from "../middlewares/validate";
import { createItemSchema, updateItemSchema } from "../validators/adminValidators";
import {
  listAdminContent, createContent, updateContent, publishContent, archiveContent,
} from "../controllers/adminContentController";

export const adminRoutes = Router();

adminRoutes.use(requireAuth, requireAdmin);

adminRoutes.get("/content", listAdminContent);
adminRoutes.post("/content", validate(createItemSchema), createContent);
adminRoutes.patch("/content/:id", validate(updateItemSchema), updateContent);
adminRoutes.post("/content/:id/publish", publishContent);
adminRoutes.post("/content/:id/archive", archiveContent);
