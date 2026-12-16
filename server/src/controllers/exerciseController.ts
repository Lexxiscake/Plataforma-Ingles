import { RequestHandler } from "express";
import { exerciseService } from "../services/exerciseService";

export const listExercisesByModule: RequestHandler = async (req, res, next) => {
  try {
    const module = req.params.module;
    const level = req.query.level as string | undefined;
    res.json({ data: await exerciseService.listByModule(module, level) });
  } catch (err) {
    next(err);
  }
};

export const getExerciseById: RequestHandler = async (req, res, next) => {
  try {
    res.json(await exerciseService.getById(req.params.id));
  } catch (err) {
    next(err);
  }
};

export const getExercisesByItem: RequestHandler = async (req, res, next) => {
  try {
    res.json({ data: await exerciseService.getByItemId(req.params.itemId) });
  } catch (err) {
    next(err);
  }
};

export const submitExercise: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    const { isCorrect, attemptsUsed } = req.body;
    res.json(await exerciseService.submit(userId, req.params.id, isCorrect, attemptsUsed));
  } catch (err) {
    next(err);
  }
};
