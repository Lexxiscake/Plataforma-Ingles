import fs from "fs";
import path from "path";
import { Pool } from "pg";
import { drizzle as drizzlePg, NodePgDatabase } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { PGlite } from "@electric-sql/pglite";
import { sql } from "drizzle-orm";
import { env } from "../config/env";
import * as schema from "./schema";

let pgPool: Pool | null = null;
let pgliteClient: PGlite | null = null;

function createDatabase(): NodePgDatabase<typeof schema> {
  if (env.databaseUrl.startsWith("pglite://")) {
    const rawTarget = env.databaseUrl.slice("pglite://".length);
    const dataDir = rawTarget === "memory"
      ? undefined
      : path.isAbsolute(rawTarget)
        ? rawTarget
        : path.resolve(__dirname, "../..", rawTarget);

    if (dataDir) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    pgliteClient = new PGlite(dataDir);
    return drizzlePglite(pgliteClient, { schema }) as unknown as NodePgDatabase<typeof schema>;
  }

  pgPool = new Pool({ connectionString: env.databaseUrl });
  return drizzlePg(pgPool, { schema });
}

export const db: NodePgDatabase<typeof schema> = createDatabase();

const INIT_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL UNIQUE,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'student',
    xp_total INTEGER NOT NULL DEFAULT 0,
    level INTEGER NOT NULL DEFAULT 1,
    streak_count INTEGER NOT NULL DEFAULT 0,
    last_study_date DATE,
    preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    revoked_at TIMESTAMP,
    device_info TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    jlpt_level TEXT NOT NULL,
    module TEXT NOT NULL,
    type TEXT NOT NULL,
    content JSONB NOT NULL,
    difficulty INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'published',
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    item_id UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    ease_factor DOUBLE PRECISION NOT NULL DEFAULT 2.5,
    interval_days INTEGER NOT NULL DEFAULT 0,
    next_review_at TIMESTAMP NOT NULL,
    correct_count INTEGER NOT NULL DEFAULT 0,
    incorrect_count INTEGER NOT NULL DEFAULT 0,
    last_reviewed_at TIMESTAMP
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS reviews_user_item_idx ON reviews (user_id, item_id)`,
  `CREATE TABLE IF NOT EXISTS review_snoozes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    item_id UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    snoozed_until TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS exercises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    module TEXT NOT NULL,
    exercise_type TEXT NOT NULL,
    config JSONB NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS exercise_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exercise_id UUID NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
    item_id UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    role TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS exams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    jlpt_level TEXT NOT NULL,
    exam_type TEXT NOT NULL,
    duration_minutes INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS exam_sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    section_name TEXT NOT NULL,
    order_index INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS exam_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id UUID NOT NULL REFERENCES exam_sections(id) ON DELETE CASCADE,
    question_content JSONB NOT NULL,
    correct_answer JSONB NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS exam_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    started_at TIMESTAMP NOT NULL DEFAULT NOW(),
    submitted_at TIMESTAMP,
    score INTEGER,
    section_scores JSONB
  )`,
  `CREATE TABLE IF NOT EXISTS exam_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attempt_id UUID NOT NULL REFERENCES exam_attempts(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES exam_questions(id) ON DELETE CASCADE,
    given_answer JSONB NOT NULL,
    is_correct BOOLEAN NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS exam_answers_attempt_question_idx ON exam_answers (attempt_id, question_id)`,
  `CREATE TABLE IF NOT EXISTS achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    badge_id TEXT NOT NULL,
    earned_at TIMESTAMP NOT NULL DEFAULT NOW()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS achievements_user_badge_idx ON achievements (user_id, badge_id)`,
  `CREATE TABLE IF NOT EXISTS daily_missions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mission_date DATE NOT NULL DEFAULT CURRENT_DATE,
    mission_type TEXT NOT NULL,
    target INTEGER NOT NULL,
    progress INTEGER NOT NULL DEFAULT 0,
    completed BOOLEAN NOT NULL DEFAULT FALSE
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS daily_missions_user_date_type_idx ON daily_missions (user_id, mission_date, mission_type)`,
  `CREATE TABLE IF NOT EXISTS daily_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_date DATE NOT NULL DEFAULT CURRENT_DATE,
    level TEXT NOT NULL,
    sections JSONB NOT NULL,
    quiz_items JSONB NOT NULL,
    score INTEGER,
    completed BOOLEAN NOT NULL DEFAULT FALSE
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS daily_plans_user_date_level_idx ON daily_plans (user_id, plan_date, level)`,
  `CREATE TABLE IF NOT EXISTS study_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_date DATE NOT NULL DEFAULT CURRENT_DATE,
    module TEXT NOT NULL,
    duration_seconds INTEGER NOT NULL DEFAULT 0,
    items_studied INTEGER NOT NULL DEFAULT 1,
    xp_earned INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS user_favorites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    item_id UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS user_favorites_user_item_idx ON user_favorites (user_id, item_id)`,
  `CREATE TABLE IF NOT EXISTS user_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    item_id UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    content TEXT NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS user_notes_user_item_idx ON user_notes (user_id, item_id)`,
  `CREATE TABLE IF NOT EXISTS xp_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action_code TEXT NOT NULL UNIQUE,
    xp_value INTEGER NOT NULL
  )`,
];

let schemaReadyPromise: Promise<void> | null = null;

export function ensureSchema(): Promise<void> {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      if (pgliteClient) {
        await pgliteClient.waitReady;
      }
      for (const stmt of INIT_STATEMENTS) {
        await db.execute(sql.raw(stmt));
      }
    })();
  }
  return schemaReadyPromise;
}

export async function closeDatabase(): Promise<void> {
  if (pgliteClient) {
    await pgliteClient.close();
    pgliteClient = null;
  }
  if (pgPool) {
    await pgPool.end();
    pgPool = null;
  }
}
