"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { askLga, type RagAnswer } from "./api";
import { userFacingError } from "@/shared/api/request";

/**
 * Public Ask LGA box.
 * Keyword search on this page stays unchanged; this form asks the RAG endpoint.
 */
export function AskLga() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<RagAnswer | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next = question.trim();
    if (next.length < 3) {
      setError("Please enter a longer question.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await askLga(next);
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(userFacingError(err, "Could not get an answer"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mb-12 border border-line bg-paper p-6 md:p-8">
      <p className="text-xs tracking-[0.18em] text-brass">ASK LGA</p>
      <h2 className="mt-2 font-display text-3xl text-ink">Ask in your own words</h2>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Ask about membership, services, offices, events, or the member directory. Answers are taken from published LGA pages and include source links.
      </p>
      <form className="mt-6 flex flex-col gap-3 sm:flex-row" onSubmit={onSubmit}>
        <input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Example: How do I get a visa recommendatory letter?"
          className="flex-1 border border-line bg-paper px-4 py-3 text-sm outline-none focus:border-brass"
          maxLength={400}
        />
        <button
          type="submit"
          disabled={loading}
          className="brass-gradient rounded-[2px] px-5 py-3 text-sm font-semibold text-brand-ink disabled:opacity-60"
        >
          {loading ? "Looking up…" : "Ask LGA"}
        </button>
      </form>
      {error ? <p className="mt-4 text-sm text-muted">{error}</p> : null}
      {result ? (
        <div className="mt-6 border-t border-line pt-5">
          <p className="whitespace-pre-line text-sm leading-relaxed text-ink">{result.answer}</p>
          {result.sources.length ? (
            <div className="mt-4">
              <p className="text-xs tracking-wide text-muted">Sources</p>
              <ul className="mt-2 space-y-1 text-sm">
                {result.sources.map((source) => (
                  <li key={`${source.url}-${source.title}`}>
                    <Link href={source.url} className="text-brass hover:underline">
                      {source.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <p className="mt-4 text-xs text-muted">
            Official pages remain the authority. If this answer is incomplete, use Search below or Contact us.
          </p>
        </div>
      ) : null}
    </section>
  );
}
