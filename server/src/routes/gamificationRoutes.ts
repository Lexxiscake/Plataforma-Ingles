// /gamification/* — API.md §8
import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import { getGamificationProfile, getTodayMissions } from "../controllers/gamificationController";

export const gamificationRoutes = Router();

gamificationRoutes.get("/profile", requireAuth, getGamificationProfile);
gamificationRoutes.get("/missions/today", requireAuth, getTodayMissions);
