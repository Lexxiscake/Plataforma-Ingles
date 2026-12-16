import { RequestHandler } from "express";
import { contentService } from "../services/contentService";

export const listByModule = (module: string): RequestHandler => async (req, res, next) => {
  try {
    const level = req.query.level as string | undefined;
    const result = await contentService.list(module, level);
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
};

export const getItemById: RequestHandler = async (req, res, next) => {
  try {
    const item = await contentService.getById(req.params.id);
    res.json(item);
  } catch (err) {
    next(err);
  }
};
