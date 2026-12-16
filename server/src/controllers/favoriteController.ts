import { RequestHandler } from "express";
import { favoriteRepository } from "../repositories/favoriteRepository";

export const listFavorites: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    res.json({ data: await favoriteRepository.listForUser(userId) });
  } catch (err) {
    next(err);
  }
};

export const addFavorite: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    res.status(201).json(await favoriteRepository.add(userId, req.params.itemId));
  } catch (err) {
    next(err);
  }
};

export const removeFavorite: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    await favoriteRepository.remove(userId, req.params.itemId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
