import { apiFetch } from "./apiClient";

export async function listExams() {
  const res = await apiFetch("/exams");
  const data = await res.json();
  return data.data;
}

export async function getExamHistory() {
  const res = await apiFetch("/exams/attempts/history");
  const data = await res.json();
  return data.data ?? [];
}

export async function startExam(examId: string) {
  const res = await apiFetch(`/exams/${examId}/start`, { method: "POST" });
  return res.json();
}

export async function saveAnswer(attemptId: string, questionId: string, answer: unknown) {
  const res = await apiFetch(`/exams/attempts/${attemptId}/answer`, {
    method: "POST",
    body: JSON.stringify({ questionId, answer }),
  });
  return res.json();
}

export async function submitExam(attemptId: string) {
  const res = await apiFetch(`/exams/attempts/${attemptId}/submit`, { method: "POST" });
  return res.json();
}
