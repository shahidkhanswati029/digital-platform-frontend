const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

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
  const res = await fetch(`${API_BASE}/public/rag/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
  const json = (await res.json()) as {
    success: boolean;
    data?: RagAnswer;
    error?: { message?: string };
  };
  if (!res.ok || !json.success || !json.data) {
    throw new Error(json.error?.message || "Could not get an answer");
  }
  return json.data;
}
