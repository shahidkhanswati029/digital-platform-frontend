import { getApiBase } from "@/shared/api/base";
import { apiFetch } from "@/shared/api/request";

export type RagSource = {
  title: string;
  url: string;
  sourceType: string;
};

export type RagAnswer = {
  question: string;
  answer: string;
  sources: RagSource[];
  mode: string;
  matches: Array<{ title: string; url: string; sourceType: string; score: number }>;
};

/** Public Ask LGA client. Questions are posted and never stored in the browser cache. */
export async function askLga(question: string): Promise<RagAnswer> {
  const json = await apiFetch<{
    success: boolean;
    data?: RagAnswer;
    error?: { message?: string };
  }>(`${getApiBase()}/public/rag/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
    timeoutMs: 60000,
  });
  if (!json.data) {
    throw new Error("Could not get an answer");
  }
  return json.data;
}
