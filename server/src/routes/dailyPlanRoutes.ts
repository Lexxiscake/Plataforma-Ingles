// /daily-plan/* — feature nueva, no estaba en API.md original; se documenta aquí
// como extensión sobre la misma base de auth/SRS/gamificación ya existente.
import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { submitQuizSchema } from "../validators/dailyPlanValidators";
import { getTodayPlan, submitPlanQuiz } from "../controllers/dailyPlanController";

export const dailyPlanRoutes = Router();

dailyPlanRoutes.get("/today", requireAuth, getTodayPlan);
dailyPlanRoutes.post("/:id/submit", requireAuth, validate(submitQuizSchema), submitPlanQuiz);
