import { RequestHandler } from "express";
import { dailyPlanService } from "../services/dailyPlanService";

export const getTodayPlan: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    const level = (req.query.level as string) ?? "n5";
    res.json(await dailyPlanService.getTodayPlan(userId, level));
  } catch (err) {
    next(err);
  }
};

export const submitPlanQuiz: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    const { answers } = req.body;
    res.json(await dailyPlanService.submitQuiz(userId, req.params.id, answers));
  } catch (err) {
    next(err);
  }
};
