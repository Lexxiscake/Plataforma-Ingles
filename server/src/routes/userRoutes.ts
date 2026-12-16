import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { updateProfileSchema, changePasswordSchema } from "../validators/userValidators";
import { getProfile, updateProfile, changePassword, getStats, getHeatmap } from "../controllers/userController";

export const userRoutes = Router();

userRoutes.get("/profile", requireAuth, getProfile);
userRoutes.patch("/profile", requireAuth, validate(updateProfileSchema), updateProfile);
userRoutes.patch("/password", requireAuth, validate(changePasswordSchema), changePassword);
userRoutes.get("/stats", requireAuth, getStats);
userRoutes.get("/heatmap", requireAuth, getHeatmap);
