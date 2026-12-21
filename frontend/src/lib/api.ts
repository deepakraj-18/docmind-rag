import type { ChatResponse, Doc } from "../types";

const API =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") || "/api";

export async function fetchSamples(): Promise<{ documents: Doc[]; suggested_questions: string[] }> {
  const res = await fetch(`${API}/samples`);
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
}

export async function fetchHealth(): Promise<{ mode: string; model: string | null }> {
  const res = await fetch(`${API}/health`);
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
}

export async function postChat(question: string, documents: Doc[]): Promise<ChatResponse> {
  const res = await fetch(`${API}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, documents, top_k: 4 }),
  });
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
}
