import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("Email inválido."),
  username: z.string().min(3, "Mínimo 3 caracteres.").max(30, "Máximo 30 caracteres."),
  // bcrypt solo usa los primeros 72 bytes: más que eso no aporta seguridad y confunde.
  password: z.string().min(8, "Mínimo 8 caracteres.").max(72, "Máximo 72 caracteres."),
});

export const loginSchema = z.object({
  email: z.string().email("Email inválido."),
  password: z.string().min(1, "La contraseña es requerida."),
});
