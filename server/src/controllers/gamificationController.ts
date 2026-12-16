import { RequestHandler } from "express";
import { gamificationService } from "../services/gamificationService";

export const getGamificationProfile: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    const profile = await gamificationService.getProfile(userId);
    if (!profile) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Usuario no encontrado." } });
    res.json(profile);
  } catch (err) {
    next(err);
  }
};

export const getTodayMissions: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    res.json({ data: await gamificationService.getTodayMissions(userId) });
  } catch (err) {
    next(err);
  }
};
