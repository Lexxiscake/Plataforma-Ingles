import { RequestHandler } from "express";
import { srsService } from "../services/srsService";

export const getPending: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    const data = await srsService.getPendingQueue(userId);
    res.json({ data });
  } catch (err) {
    next(err);
  }
};

export const getPendingCount: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    res.json(await srsService.getPendingCount(userId));
  } catch (err) {
    next(err);
  }
};

export const submitReview: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    const { itemId } = req.params;
    const { quality } = req.body;
    res.json(await srsService.submitReview(userId, itemId, quality));
  } catch (err) {
    next(err);
  }
};

export const postponeReview: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    const { itemId } = req.params;
    res.status(201).json(await srsService.postpone(userId, itemId));
  } catch (err) {
    next(err);
  }
};

export const getDeck: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    const { module, level, favorites, limit } = req.query;
    const result = await srsService.getDeck(userId, {
      module: module as string | undefined,
      level: level as string | undefined,
      favorites: favorites === "true",
      limit: limit ? Number(limit) : undefined,
    });
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
};
