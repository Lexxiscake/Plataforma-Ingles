import { z } from "zod";

export const updateProfileSchema = z.object({
  username: z.string().min(3).max(30).optional(),
  preferences: z.record(z.unknown()).optional(),
});

export const deleteAccountSchema = z.object({
  password: z.string().min(1, "Confirma tu contraseña actual."),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
});
