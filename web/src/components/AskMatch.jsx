import { useState } from "react";
import { api } from "../api.js";

const SUGGESTIONS = [
  "Who is the top scorer?",
  "What is the score?",
  "How many wickets?",
];

export default function AskMatch({ matchId }) {
  const [q, setQ] = useState("");
  const [a, setA] = useState("");
  const [loading, setLoading] = useState(false);

  const ask = async (question) => {
    const text = (question ?? q).trim();
    if (!text) return;
    setLoading(true);
    setA("");
    try {
      const res = await api.ask(matchId, text);
      setA(res.answer);
    } catch {
      setA("Could not answer right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section aria-label="Ask the match" className="card">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Ask the match
        </h2>
        <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold text-indigo-300">
          AI
        </span>
      </div>

      <div className="mb-2 flex flex-wrap gap-1.5">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => {
              setQ(s);
              ask(s);
            }}
            className="rounded-full bg-slate-800/80 px-3 py-1 text-xs text-slate-300 ring-1 ring-white/5 transition hover:bg-slate-700"
          >
            {s}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask();
        }}
        className="flex gap-2"
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ask about the match…"
          aria-label="Ask a question about the match"
          className="flex-1 rounded-xl bg-slate-800/80 px-3 py-2 text-sm outline-none ring-1 ring-white/5 focus:ring-2 focus:ring-indigo-500"
        />
        <button
          disabled={loading}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold transition active:scale-95 disabled:opacity-40"
        >
          {loading ? "…" : "Ask"}
        </button>
      </form>

      {a && (
        <p
          role="status"
          className="mt-3 rounded-xl bg-indigo-500/10 px-3 py-2 text-sm text-indigo-100 ring-1 ring-indigo-500/20 slide-up"
        >
          {a}
        </p>
      )}
    </section>
  );
}