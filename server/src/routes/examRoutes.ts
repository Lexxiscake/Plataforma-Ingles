// /exams/* — API.md §7
import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { saveAnswerSchema } from "../validators/examValidators";
import {
  listExams, getExamDetail, startExam, saveAnswer, submitExam, getExamResults, getExamHistory,
} from "../controllers/examController";

export const examRoutes = Router();

// IMPORTANTE: /attempts/history debe registrarse ANTES de /:id para no colisionar
// con el parámetro dinámico (Express matchea rutas en orden de registro).
examRoutes.get("/attempts/history", requireAuth, getExamHistory);
examRoutes.get("/", requireAuth, listExams);
examRoutes.get("/:id", requireAuth, getExamDetail);
examRoutes.post("/:id/start", requireAuth, startExam);
examRoutes.post("/attempts/:attemptId/answer", requireAuth, validate(saveAnswerSchema), saveAnswer);
examRoutes.post("/attempts/:attemptId/submit", requireAuth, submitExam);
examRoutes.get("/attempts/:attemptId/results", requireAuth, getExamResults);
