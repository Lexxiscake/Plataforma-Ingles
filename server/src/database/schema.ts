import { sql } from "drizzle-orm";
import {
  pgTable,
  uuid,
  text,
  integer,
  doublePrecision,
  boolean,
  date,
  timestamp,
  jsonb,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("student"),
  xpTotal: integer("xp_total").notNull().default(0),
  level: integer("level").notNull().default(1),
  streakCount: integer("streak_count").notNull().default(0),
  lastStudyDate: date("last_study_date"),
  preferences: jsonb("preferences").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const refreshTokens = pgTable("refresh_tokens", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  revokedAt: timestamp("revoked_at"),
  deviceInfo: text("device_info"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const items = pgTable("items", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  jlptLevel: text("jlpt_level").notNull(),
  module: text("module").notNull(),
  type: text("type").notNull(),
  content: jsonb("content").$type<Record<string, unknown>>().notNull(),
  difficulty: integer("difficulty").notNull().default(1),
  status: text("status").notNull().default("published"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    itemId: uuid("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    easeFactor: doublePrecision("ease_factor").notNull().default(2.5),
    intervalDays: integer("interval_days").notNull().default(0),
    nextReviewAt: timestamp("next_review_at").notNull(),
    correctCount: integer("correct_count").notNull().default(0),
    incorrectCount: integer("incorrect_count").notNull().default(0),
    lastReviewedAt: timestamp("last_reviewed_at"),
  },
  (table) => [uniqueIndex("reviews_user_item_idx").on(table.userId, table.itemId)]
);

export const reviewSnoozes = pgTable("review_snoozes", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  itemId: uuid("item_id")
    .notNull()
    .references(() => items.id, { onDelete: "cascade" }),
  snoozedUntil: timestamp("snoozed_until").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const exercises = pgTable("exercises", {
  id: uuid("id").defaultRandom().primaryKey(),
  module: text("module").notNull(),
  exerciseType: text("exercise_type").notNull(),
  config: jsonb("config").$type<Record<string, unknown>>().notNull(),
});

export const exerciseItems = pgTable("exercise_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  exerciseId: uuid("exercise_id")
    .notNull()
    .references(() => exercises.id, { onDelete: "cascade" }),
  itemId: uuid("item_id")
    .notNull()
    .references(() => items.id, { onDelete: "cascade" }),
  role: text("role").$type<"primary" | "context">().notNull(),
});

export const exams = pgTable("exams", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  jlptLevel: text("jlpt_level").notNull(),
  examType: text("exam_type").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
});

export const examSections = pgTable("exam_sections", {
  id: uuid("id").defaultRandom().primaryKey(),
  examId: uuid("exam_id")
    .notNull()
    .references(() => exams.id, { onDelete: "cascade" }),
  sectionName: text("section_name").notNull(),
  orderIndex: integer("order_index").notNull(),
});

export const examQuestions = pgTable("exam_questions", {
  id: uuid("id").defaultRandom().primaryKey(),
  sectionId: uuid("section_id")
    .notNull()
    .references(() => examSections.id, { onDelete: "cascade" }),
  questionContent: jsonb("question_content").$type<Record<string, unknown>>().notNull(),
  correctAnswer: jsonb("correct_answer").$type<unknown>().notNull(),
});

export const examAttempts = pgTable("exam_attempts", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  examId: uuid("exam_id")
    .notNull()
    .references(() => exams.id, { onDelete: "cascade" }),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  submittedAt: timestamp("submitted_at"),
  score: integer("score"),
  sectionScores: jsonb("section_scores").$type<Record<string, unknown>>(),
});

export const examAnswers = pgTable(
  "exam_answers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    attemptId: uuid("attempt_id")
      .notNull()
      .references(() => examAttempts.id, { onDelete: "cascade" }),
    questionId: uuid("question_id")
      .notNull()
      .references(() => examQuestions.id, { onDelete: "cascade" }),
    givenAnswer: jsonb("given_answer").$type<unknown>().notNull(),
    isCorrect: boolean("is_correct").notNull(),
  },
  (table) => [uniqueIndex("exam_answers_attempt_question_idx").on(table.attemptId, table.questionId)]
);

export const achievements = pgTable(
  "achievements",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    badgeId: text("badge_id").notNull(),
    earnedAt: timestamp("earned_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("achievements_user_badge_idx").on(table.userId, table.badgeId)]
);

export const dailyMissions = pgTable(
  "daily_missions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    missionDate: date("mission_date").notNull().default(sql`CURRENT_DATE`),
    missionType: text("mission_type").notNull(),
    target: integer("target").notNull(),
    progress: integer("progress").notNull().default(0),
    completed: boolean("completed").notNull().default(false),
  },
  (table) => [
    uniqueIndex("daily_missions_user_date_type_idx").on(table.userId, table.missionDate, table.missionType),
  ]
);

export const dailyPlans = pgTable(
  "daily_plans",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    planDate: date("plan_date").notNull().default(sql`CURRENT_DATE`),
    level: text("level").notNull(),
    sections: jsonb("sections").$type<unknown>().notNull(),
    quizItems: jsonb("quiz_items").$type<unknown>().notNull(),
    score: integer("score"),
    completed: boolean("completed").notNull().default(false),
  },
  (table) => [uniqueIndex("daily_plans_user_date_level_idx").on(table.userId, table.planDate, table.level)]
);

export const studySessions = pgTable("study_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  sessionDate: date("session_date").notNull().default(sql`CURRENT_DATE`),
  module: text("module").notNull(),
  durationSeconds: integer("duration_seconds").notNull().default(0),
  itemsStudied: integer("items_studied").notNull().default(1),
  xpEarned: integer("xp_earned").notNull().default(0),
});

export const userFavorites = pgTable(
  "user_favorites",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    itemId: uuid("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
  },
  (table) => [uniqueIndex("user_favorites_user_item_idx").on(table.userId, table.itemId)]
);

export const userNotes = pgTable(
  "user_notes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    itemId: uuid("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
  },
  (table) => [uniqueIndex("user_notes_user_item_idx").on(table.userId, table.itemId)]
);

export const xpRules = pgTable("xp_rules", {
  id: uuid("id").defaultRandom().primaryKey(),
  actionCode: text("action_code").notNull().unique(),
  xpValue: integer("xp_value").notNull(),
});
