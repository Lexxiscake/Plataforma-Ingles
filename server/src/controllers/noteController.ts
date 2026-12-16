import { RequestHandler } from "express";
import { noteRepository } from "../repositories/noteRepository";

export const getNote: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    const note = await noteRepository.findForItem(userId, req.params.itemId);
    res.json(note ?? { content: null });
  } catch (err) {
    next(err);
  }
};

export const putNote: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as any).user.sub;
    const { content } = req.body;
    res.json(await noteRepository.upsert(userId, req.params.itemId, content));
  } catch (err) {
    next(err);
  }
};
