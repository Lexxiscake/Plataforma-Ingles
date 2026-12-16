import { RequestHandler } from "express";
import { examService } from "../services/examService";

export const listExams: RequestHandler = async (req, res, next) => {
  try {
    const level = req.query.level as string | undefined;
    const type = req.query.type as string | undefined;
    res.json({ data: await examService.list(level, type) });
  } catch (err) {
    next(err);
  }
};

export const getExamDetail: RequestHandler = async (req, res, next) => {
  try {
    res.json(await examService.getDetail(req.params.id));
  } catch (err) {
    next(err);
  }
};

export const startExam: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    res.status(201).json(await examService.start(userId, req.params.id));
  } catch (err) {
    next(err);
  }
};

export const saveAnswer: RequestHandler = async (req, res, next) => {
  try {
    const { attemptId } = req.params;
    const { questionId, answer } = req.body;
    res.json(await examService.saveAnswer(attemptId, questionId, answer));
  } catch (err) {
    next(err);
  }
};

export const submitExam: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    const { attemptId } = req.params;
    res.json(await examService.submit(userId, attemptId));
  } catch (err) {
    next(err);
  }
};

export const getExamResults: RequestHandler = async (req, res, next) => {
  try {
    res.json(await examService.getResults(req.params.attemptId));
  } catch (err) {
    next(err);
  }
};

export const getExamHistory: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    res.json({ data: await examService.getHistory(userId) });
  } catch (err) {
    next(err);
  }
};
