import { RequestHandler } from "express";
import { userRepository } from "../repositories/userRepository";
import { userStatsService } from "../services/userStatsService";
import { hashPassword, comparePassword } from "../utils/password";
import { AppError } from "../utils/AppError";

export const getProfile: RequestHandler = async (req, res, next) => {
  try {
    const authUser = (req as any).user;
    const user = await userRepository.findById(authUser.sub);
    if (!user) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Usuario no encontrado." } });
    const { passwordHash, ...safeUser } = user;
    res.json(safeUser);
  } catch (err) {
    next(err);
  }
};

// PATCH /user/profile — API.md §3 (username, preferences)
export const updateProfile: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    const { username, preferences } = req.body;
    const updated = await userRepository.updateProfile(userId, { username, preferences });
    const { passwordHash, ...safeUser } = updated;
    res.json(safeUser);
  } catch (err) {
    next(err);
  }
};

// PATCH /user/password — API.md §3
export const changePassword: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    const { currentPassword, newPassword } = req.body;

    const user = await userRepository.findById(userId);
    if (!user) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Usuario no encontrado." } });

    const valid = await comparePassword(currentPassword, user.passwordHash);
    if (!valid) throw new AppError(401, "INVALID_CREDENTIALS", "La contraseña actual es incorrecta.");

    const newHash = await hashPassword(newPassword);
    await userRepository.updatePasswordHash(userId, newHash);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

// GET /user/export — descarga de todos tus datos (JSON)
export const exportData: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    res.json(await userRepository.getExportData(userId));
  } catch (err) {
    next(err);
  }
};

// DELETE /user/account — borrado permanente con confirmación de contraseña (cascade en BD)
export const deleteAccount: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    const { password } = req.body;
    const user = await userRepository.findById(userId);
    if (!user) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Usuario no encontrado." } });
    const valid = await comparePassword(password, user.passwordHash);
    if (!valid) throw new AppError(401, "INVALID_CREDENTIALS", "La contraseña es incorrecta.");
    await userRepository.deleteUser(userId);
    res.clearCookie("refresh_token", { httpOnly: true, secure: req.secure, sameSite: "strict", path: "/" });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

export const getStats: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    const days = Number(req.query.range?.toString().replace("d", "")) || 30;
    res.json(await userStatsService.getStats(userId, days));
  } catch (err) {
    next(err);
  }
};

export const getHeatmap: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    const days = Number(req.query.days) || 90;
    res.json({ data: await userStatsService.getHeatmap(userId, days) });
  } catch (err) {
    next(err);
  }
};
