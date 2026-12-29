"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { askLga, type RagSource } from "./api";
import { Spinner } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
  sources?: RagSource[];
};

const SUGGESTIONS = [
  "What is LGA?",
  "How can I become a member?",
  "What is the membership fee for corporate class?",
  "How do I get a visa recommendatory letter?",
];

/**
 * Homepage AI assistant.
 * Answers stay grounded in published LGA pages and do not replace the rest of the site.
 */
export function LgaAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hello. I am the LGA assistant. Ask about membership, fees, visa letters, offices, or the public directory.",
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pane = endRef.current?.parentElement;
    if (pane && pane.clientHeight > 0) {
      pane.scrollTop = pane.scrollHeight - pane.clientHeight;
    }
  }, [messages, open]);

  async function send(question: string) {
    const next = question.trim();
    if (next.length < 2 || loading) return;
    setInput("");
    setMessages((current) => [...current, { id: `${Date.now()}-q`, role: "user", text: next }]);
    setLoading(true);
    try {
      const data = await askLga(next.length < 3 ? `${next}?` : next);
      setMessages((current) => [
        ...current,
        {
          id: `${Date.now()}-a`,
          role: "assistant",
          text: data.answer,
          sources: data.sources,
        },
      ]);
    } catch (err) {
      setMessages((current) => [
        ...current,
        {
          id: `${Date.now()}-e`,
          role: "assistant",
          text: userFacingError(err, "I could not get an answer just now. Please try again."),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void send(input);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open ? (
        <section
          className="flex w-[min(24rem,calc(100vw-2rem))] flex-col border border-line bg-paper text-ink shadow-2xl"
          style={{ height: "min(34rem, calc(100dvh - 5.5rem))" }}
        >
          <header className="flex shrink-0 items-start justify-between border-b border-line bg-brand-ink px-4 py-3 text-brand-paper">
            <div>
              <p className="text-[11px] tracking-[0.18em] text-brass">LGA ASSISTANT</p>
              <h2 className="font-display text-2xl">Ask about the association</h2>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-sm text-brass-soft hover:text-brand-paper"
              aria-label="Close assistant"
            >
              Close
            </button>
          </header>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4" data-scroll-pane>
            {messages.map((message) => (
              <div
                key={message.id}
                className={
                  message.role === "user"
                    ? "ml-8 bg-mist px-3 py-2 text-sm text-ink"
                    : "mr-4 text-sm leading-relaxed text-ink"
                }
              >
                <p className="whitespace-pre-line">{message.text}</p>
                {message.sources?.length ? (
                  <ul className="mt-2 space-y-1 text-xs">
                    {message.sources.map((source) => (
                      <li key={`${source.url}-${source.title}`}>
                        <Link href={source.url} className="text-brass hover:underline">
                          {source.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
            {loading ? (
              <p className="flex items-center gap-2 text-xs text-muted">
                <Spinner size="sm" label="Looking through published LGA pages" />
                Looking through published LGA pages…
              </p>
            ) : null}
            <div ref={endRef} />
          </div>
          <div className="shrink-0 border-t border-line px-3 py-3">
            <div className="mb-2 flex gap-2 overflow-x-auto pb-1">
              {SUGGESTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => void send(item)}
                  className="shrink-0 border border-line px-2 py-1 text-[11px] text-muted hover:border-brass hover:text-ink"
                >
                  {item}
                </button>
              ))}
            </div>
            <form className="flex gap-2" onSubmit={onSubmit}>
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask a question"
                maxLength={400}
                className="flex-1 border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-brass"
              />
              <button
                type="submit"
                disabled={loading}
                className="brass-gradient rounded-[2px] px-3 py-2 text-xs font-semibold text-brand-ink disabled:opacity-60"
              >
                Send
              </button>
            </form>
          </div>
        </section>
      ) : null}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="brass-gradient rounded-full px-5 py-3 text-sm font-semibold text-brand-ink shadow-lg"
      >
        {open ? "Hide assistant" : "Ask LGA"}
      </button>
    </div>
  );
}
