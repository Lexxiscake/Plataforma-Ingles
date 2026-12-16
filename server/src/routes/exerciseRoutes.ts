import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { submitExerciseSchema } from "../validators/exerciseValidators";
import {
  listExercisesByModule, getExerciseById, getExercisesByItem, submitExercise,
} from "../controllers/exerciseController";

export const exerciseRoutes = Router();

exerciseRoutes.get("/by-module/:module", requireAuth, listExercisesByModule);
exerciseRoutes.get("/by-item/:itemId", requireAuth, getExercisesByItem);
exerciseRoutes.get("/:id", requireAuth, getExerciseById);
exerciseRoutes.post("/:id/submit", requireAuth, validate(submitExerciseSchema), submitExercise);
