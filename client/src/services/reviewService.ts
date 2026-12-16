import { apiFetch } from "./apiClient";

export interface PendingReviewEntry {
  reviewId: string;
  itemId: string;
  easeFactor: number;
  intervalDays: number;
  nextReviewAt: string;
  module: string;
  content: Record<string, any>;
}

export async function getPendingQueue(): Promise<PendingReviewEntry[]> {
  const res = await apiFetch("/review/pending");
  const data = await res.json();
  return data.data;
}

export async function getPendingCount(): Promise<number> {
  const res = await apiFetch("/review/pending/count");
  const data = await res.json();
  return data.count;
}

export async function submitReview(itemId: string, quality: number) {
  const res = await apiFetch(`/review/${itemId}`, {
    method: "POST",
    body: JSON.stringify({ quality }),
  });
  return res.json();
}

export async function postponeReview(itemId: string) {
  const res = await apiFetch(`/review/${itemId}/postpone`, {
    method: "POST",
  });
  return res.json();
}
