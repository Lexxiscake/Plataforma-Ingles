import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { submitReviewSchema } from "../validators/reviewValidators";
import { getPending, getPendingCount, submitReview, postponeReview, getDeck } from "../controllers/reviewController";

export const reviewRoutes = Router();

reviewRoutes.get("/pending", requireAuth, getPending);
reviewRoutes.get("/pending/count", requireAuth, getPendingCount);
reviewRoutes.get("/deck", requireAuth, getDeck); // GET /flashcards/deck vive aquí por compartir srsService
reviewRoutes.post("/:itemId", requireAuth, validate(submitReviewSchema), submitReview);
reviewRoutes.post("/:itemId/postpone", requireAuth, postponeReview);
