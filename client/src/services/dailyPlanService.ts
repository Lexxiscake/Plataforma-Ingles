import { apiFetch } from "./apiClient";

export interface PlanItem {
  id: string;
  content: Record<string, any>;
}

export interface PlanSection {
  label: string;
  items: PlanItem[];
}

export interface DailyPlan {
  id: string;
  level: string;
  sections: Record<string, PlanSection>;
  quizItems: { itemId: string; question: string; options: string[]; correctAnswer: string }[];
  completed: boolean;
  score: number | null;
}

export async function getTodayPlan(level: string): Promise<DailyPlan> {
  const res = await apiFetch(`/daily-plan/today?level=${level}`);
  return res.json();
}

export async function submitPlanQuiz(planId: string, answers: Record<string, string>) {
  const res = await apiFetch(`/daily-plan/${planId}/submit`, {
    method: "POST",
    body: JSON.stringify({ answers }),
  });
  return res.json();
}
