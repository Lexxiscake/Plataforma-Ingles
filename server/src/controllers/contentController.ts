import { RequestHandler } from "express";
import { contentService } from "../services/contentService";

export const listByModule = (module: string): RequestHandler => async (req, res, next) => {
  try {
    const level = req.query.level as string | undefined;
    // Con ?page= o ?q= se usa búsqueda/paginación en servidor (compat: sin params = lista completa)
    if (req.query.page !== undefined || req.query.q !== undefined) {
      const result = await contentService.listSearch(module, {
        level,
        q: req.query.q?.toString(),
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 50,
      });
      return res.json(result);
    }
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
