// /favorites, /notes — API.md §9
import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { putNoteSchema } from "../validators/noteValidators";
import { listFavorites, addFavorite, removeFavorite } from "../controllers/favoriteController";
import { getNote, putNote } from "../controllers/noteController";

export const favoriteRoutes = Router();
favoriteRoutes.get("/", requireAuth, listFavorites);
favoriteRoutes.post("/:itemId", requireAuth, addFavorite);
favoriteRoutes.delete("/:itemId", requireAuth, removeFavorite);

export const noteRoutes = Router();
noteRoutes.get("/:itemId", requireAuth, getNote);
noteRoutes.put("/:itemId", requireAuth, validate(putNoteSchema), putNote);
