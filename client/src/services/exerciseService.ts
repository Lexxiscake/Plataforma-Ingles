import { apiFetch } from "./apiClient";

export interface ExerciseItem {
  id: string;
  module: string;
  exerciseType: string;
  config: {
    question: string;
    correctAnswer?: string;
    correctIndex?: number;
    options: string[];
  };
}

export async function listExercisesByModule(module: string, level?: string): Promise<ExerciseItem[]> {
  const q = level ? `?level=${level}` : "";
  const res = await apiFetch(`/exercises/by-module/${module}${q}`);
  const data = await res.json();
  return data.data;
}

export async function submitExercise(exerciseId: string, isCorrect: boolean, attemptsUsed = 1) {
  const res = await apiFetch(`/exercises/${exerciseId}/submit`, {
    method: "POST",
    body: JSON.stringify({ isCorrect, attemptsUsed }),
  });
  return res.json();
}
