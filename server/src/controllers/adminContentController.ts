import { RequestHandler } from "express";
import { contentService } from "../services/contentService";

export const listAdminContent: RequestHandler = async (req, res, next) => {
  try {
    const { level, module, status } = req.query as Record<string, string | undefined>;
    res.json({ data: await contentService.listForAdmin({ jlptLevel: level, module, status }) });
  } catch (err) {
    next(err);
  }
};

export const createContent: RequestHandler = async (req, res, next) => {
  try {
    res.status(201).json(await contentService.createDraft(req.body));
  } catch (err) {
    next(err);
  }
};

export const updateContent: RequestHandler = async (req, res, next) => {
  try {
    res.json(await contentService.update(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
};

export const publishContent: RequestHandler = async (req, res, next) => {
  try {
    res.json(await contentService.publish(req.params.id));
  } catch (err) {
    next(err);
  }
};

export const archiveContent: RequestHandler = async (req, res, next) => {
  try {
    res.json(await contentService.archive(req.params.id));
  } catch (err) {
    next(err);
  }
};
