import { Router } from "express";
import { register, login, refresh, logout } from "../controllers/authController";
import { validate } from "../middlewares/validate";
import { loginRateLimit, refreshRateLimit, registerRateLimit } from "../middlewares/security";
import { registerSchema, loginSchema } from "../validators/authValidators";

export const authRoutes = Router();

// Rate limiting: login por IP+email (fuerza bruta sobre una cuenta), registro por IP,
// refresh acotado (el cliente legitimo solo renueva al expirar el access token de 15 min).
authRoutes.post("/register", registerRateLimit, validate(registerSchema), register);
authRoutes.post("/login", loginRateLimit, validate(loginSchema), login);
authRoutes.post("/refresh", refreshRateLimit, refresh);
authRoutes.post("/logout", logout);
