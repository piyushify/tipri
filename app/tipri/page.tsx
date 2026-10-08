"use client";

import { FormEvent, useRef, useState } from "react";
import Link from "next/link";
import { FaArrowUp, FaLeaf, FaBookOpen, FaFlask, FaStop } from "react-icons/fa6";

const suggestions = [
  "What do we know about Lakadong turmeric?",
  "Which indigenous crops are documented in Tipri?",
  "How can I document traditional plant knowledge responsibly?",
  "What is community knowledge and how is it verified?",
];

export default function TipriAIPage() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  async function askQuestion(value: string) {
    const trimmed = value.trim();
    if (!trimmed || loading) return;
    setQuestion(trimmed);
    setAnswer("");
    setLoading(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const cacheKey = `tipri-ai:${trimmed.toLowerCase()}`;
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        setAnswer(cached);
        setLoading(false);
        return;
      }

      const response = await fetch("/api/tipri", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
        signal: controller.signal,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Tipri AI request failed.");
      if (!data.answer) throw new Error("Tipri AI returned an empty response.");
      setAnswer(data.answer);
      sessionStorage.setItem(cacheKey, data.answer);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.error("Tipri AI request:", error);
      setAnswer(error instanceof Error ? error.message : "I couldn't reach Tipri AI right now. Please try again.");
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setLoading(false);
    }
  }

  function stopGeneration() {
    abortRef.current?.abort();
  }

  function ask(event?: FormEvent) {
    event?.preventDefault();
    void askQuestion(question);
  }

  return (
    <main id="main" className="tipri-ai-page min-h-[calc(100dvh-4rem)] px-4 py-8 pb-nav lg:px-8 lg:py-14">
      <div className="mx-auto max-w-5xl">
        <div className="grid gap-8 lg:grid-cols-[.75fr_1.25fr] lg:items-end">
          <section>
            <div className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-surface px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-muted"><span className="size-2 rounded-full bg-brand" /> Tipri intelligence</div>
            <h1 className="mt-5 max-w-xl text-5xl font-black leading-[.95] tracking-[-0.04em] text-ink sm:text-6xl">Ask the knowledge.<br /><span className="text-brand">Understand the roots.</span></h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-muted">Ask questions about the knowledge documented by Tipri. Answers are grounded in our records and clearly separate documented evidence from uncertainty.</p>
          </section>
          <section className="rounded-[2rem] border border-ink/10 bg-surface p-3 shadow-[0_20px_60px_rgba(40,35,25,.08)] sm:p-5">
            <form onSubmit={ask}>
              <textarea id="tipri-question" value={question} onChange={(e) => setQuestion(e.target.value)} rows={5} maxLength={700} disabled={loading} className="w-full resize-none bg-transparent p-2 text-lg leading-7 text-ink outline-none placeholder:text-muted/60" placeholder="Ask anything about Meghalaya's documented traditional knowledge…" />
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
                <span className="text-xs font-medium text-muted">{loading ? "Tipri is thinking…" : `${question.length}/700`}</span>
                {loading ? (
                  <button type="button" onClick={stopGeneration} aria-label="Stop generating" title="Stop generating" className="grid size-12 place-items-center rounded-full bg-ink text-surface transition hover:bg-brand" >
                    <FaStop aria-hidden className="size-3.5" />
                  </button>
                ) : (
                  <button aria-label="Ask Tipri AI" disabled={!question.trim()} className="grid size-12 place-items-center rounded-full bg-ink text-surface transition hover:bg-brand disabled:opacity-40"><FaArrowUp aria-hidden /></button>
                )}
              </div>
            </form>
          </section>
        </div>

        {answer ? (
          <section className="mt-8 overflow-hidden rounded-[2rem] border border-ink/10 bg-surface shadow-sm" aria-live="polite">
            <div className="flex items-center justify-between border-b border-line px-5 py-4"><div className="flex items-center gap-2 text-sm font-bold"><span className="grid size-8 place-items-center rounded-xl bg-brand/10 text-brand"><FaLeaf /></span> Tipri AI</div><span className="text-xs text-muted">{loading ? "Generating…" : "Grounded response"}</span></div>
            <div className="px-5 py-6"><p className="whitespace-pre-wrap text-[1.05rem] leading-8 text-ink/80">{answer}</p></div>
          </section>
        ) : (
          <section className="mt-8 grid gap-3 sm:grid-cols-3">
            {[{icon: FaBookOpen, title: "Documented knowledge", text: "Ask about records already collected by Tipri."}, {icon: FaLeaf, title: "Living traditions", text: "Explore plants, crops, food, language and practices."}, {icon: FaFlask, title: "Evidence matters", text: "See where community knowledge meets research."}].map(({icon: Icon, title, text}) => <div key={title} className="rounded-3xl border border-ink/10 bg-surface/70 p-5"><Icon className="size-5 text-brand" /><h2 className="mt-4 font-bold text-ink">{title}</h2><p className="mt-1 text-sm leading-6 text-muted">{text}</p></div>)}
          </section>
        )}

        <section className="mt-8">
          <div className="flex items-center justify-between"><h2 className="text-sm font-bold uppercase tracking-[0.16em] text-muted">Try asking</h2><Link href="/explore" className="text-sm font-bold text-brand">Browse knowledge →</Link></div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">{suggestions.map((suggestion) => <button key={suggestion} type="button" onClick={() => void askQuestion(suggestion)} className="rounded-2xl border border-ink/10 bg-surface p-4 text-left text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:border-brand/40">{suggestion}</button>)}</div>
        </section>
        <p className="mt-8 text-center text-xs leading-5 text-muted">Tipri AI is for exploration and learning. It does not replace medical, scientific, or community expertise.</p>
      </div>
    </main>
  );
}
