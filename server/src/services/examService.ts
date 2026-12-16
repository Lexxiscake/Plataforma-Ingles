// Motor de exámenes — API.md §7, DATABASE.md (exams/exam_sections/exam_questions/exam_attempts)
import { examRepository } from "../repositories/examRepository";
import { gamificationService } from "./gamificationService";
import { AppError } from "../utils/AppError";

// Mapeo examType -> action_code de xp_rules, GAMIFICATION.md §2
const XP_ACTION_BY_EXAM_TYPE: Record<string, string | null> = {
  mini: "exam_mini_complete",
  unit: "exam_unit_complete",
  full_simulation: "exam_full_complete",
  level_test: null, // No otorga XP — GAMIFICATION.md §2, es onboarding, no logro
};

export const examService = {
  list(jlptLevel?: string, examType?: string) {
    return examRepository.listByFilters(jlptLevel, examType);
  },

  async getDetail(examId: string) {
    const exam = await examRepository.findById(examId);
    if (!exam) throw new AppError(404, "NOT_FOUND", "Examen no encontrado.");
    return exam;
  },

  // Inicia intento y devuelve preguntas SIN correctAnswer (API.md §7: "sin respuestas")
  async start(userId: string, examId: string) {
    const exam = await examRepository.findById(examId);
    if (!exam) throw new AppError(404, "NOT_FOUND", "Examen no encontrado.");

    const attempt = await examRepository.createAttempt({ userId, examId });
    const sections = await examRepository.findSectionsWithQuestions(examId);

    const sectionsWithQuestions = await Promise.all(
      sections.map(async (section) => {
        const questions = await examRepository.findQuestionsBySection(section.id);
        return {
          ...section,
          questions: questions.map((q) => ({
            id: q.id,
            questionContent: q.questionContent, // correctAnswer deliberadamente omitido
          })),
        };
      })
    );

    return { attemptId: attempt.id, exam, sections: sectionsWithQuestions };
  },

  // Autosave de una respuesta individual durante el examen (API.md §7)
  async saveAnswer(attemptId: string, questionId: string, givenAnswer: unknown) {
    const attempt = await examRepository.findAttemptById(attemptId);
    if (!attempt) throw new AppError(404, "NOT_FOUND", "Intento no encontrado.");
    if (attempt.submittedAt) {
      throw new AppError(409, "EXAM_ALREADY_SUBMITTED", "Este examen ya fue enviado.");
    }

    const question = await examRepository.findQuestionById(questionId);
    if (!question) throw new AppError(404, "NOT_FOUND", "Pregunta no encontrada.");

    const isCorrect = JSON.stringify(givenAnswer) === JSON.stringify(question.correctAnswer);
    return examRepository.upsertAnswer({ attemptId, questionId, givenAnswer, isCorrect });
  },

  // Envío final — corrige, calcula desglose por sección, otorga XP
  async submit(userId: string, attemptId: string) {
    const attempt = await examRepository.findAttemptById(attemptId);
    if (!attempt) throw new AppError(404, "NOT_FOUND", "Intento no encontrado.");
    if (attempt.submittedAt) {
      throw new AppError(409, "EXAM_ALREADY_SUBMITTED", "Este examen ya fue enviado.");
    }

    const exam = await examRepository.findById(attempt.examId);
    if (!exam) throw new AppError(404, "NOT_FOUND", "Examen no encontrado.");

    const sections = await examRepository.findSectionsWithQuestions(attempt.examId);
    const answers = await examRepository.findAnswersForAttempt(attemptId);

    let totalQuestions = 0;
    let totalCorrect = 0;
    const sectionScores: Record<string, { correct: number; total: number }> = {};

    for (const section of sections) {
      const questions = await examRepository.findQuestionsBySection(section.id);
      const sectionAnswers = answers.filter((a) => questions.some((q) => q.id === a.questionId));
      const correctInSection = sectionAnswers.filter((a) => a.isCorrect).length;

      sectionScores[section.sectionName] = { correct: correctInSection, total: questions.length };
      totalQuestions += questions.length;
      totalCorrect += correctInSection;
    }

    const score = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
    const updated = await examRepository.submitAttempt(attemptId, score, sectionScores);

    // XP nunca aislado — se otorga aquí como efecto secundario del envío real (API.md §8)
    const actionCode = XP_ACTION_BY_EXAM_TYPE[exam.examType];
    const xpResult = actionCode ? await gamificationService.applyXP(userId, actionCode) : null;

    return { attempt: updated, sectionScores, xp: xpResult };
  },

  async getResults(attemptId: string) {
    const attempt = await examRepository.findAttemptById(attemptId);
    if (!attempt) throw new AppError(404, "NOT_FOUND", "Intento no encontrado.");
    if (!attempt.submittedAt) {
      throw new AppError(409, "EXAM_ALREADY_SUBMITTED", "Este examen aún no ha sido enviado.");
    }
    return attempt;
  },

  getHistory(userId: string) {
    return examRepository.findAttemptHistoryReal(userId);
  },
};
