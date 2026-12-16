// GET /alphabet, /vocabulary, /verbs, /grammar, /idioms — módulos de contenido en inglés
import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import { listByModule, getItemById } from "../controllers/contentController";

export const contentRoutes = Router();

contentRoutes.get("/alphabet", requireAuth, listByModule("alphabet"));
contentRoutes.get("/alphabet/:id", requireAuth, getItemById);
contentRoutes.get("/vocabulary", requireAuth, listByModule("vocabulary"));
contentRoutes.get("/vocabulary/:id", requireAuth, getItemById);
contentRoutes.get("/grammar", requireAuth, listByModule("grammar"));
contentRoutes.get("/grammar/:id", requireAuth, getItemById);
contentRoutes.get("/verbs", requireAuth, listByModule("verb"));
contentRoutes.get("/verbs/:id", requireAuth, getItemById);
contentRoutes.get("/idioms", requireAuth, listByModule("idiom"));
contentRoutes.get("/idioms/:id", requireAuth, getItemById);
contentRoutes.get("/listening", requireAuth, listByModule("listening"));
contentRoutes.get("/listening/:id", requireAuth, getItemById);
contentRoutes.get("/reading", requireAuth, listByModule("reading"));
contentRoutes.get("/reading/:id", requireAuth, getItemById);
contentRoutes.get("/writing", requireAuth, listByModule("writing"));
contentRoutes.get("/writing/:id", requireAuth, getItemById);
