import { useEffect, useRef, useState } from "react";
import { api } from "../api.js";

export default function Chat({ matchId, messages, onError }) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      await api.chat(matchId, text.trim());
      setText("");
    } catch (err) {
      onError?.(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <section aria-label="Fan chat" className="card">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Fan chat
        </h2>
        <span className="text-xs text-slate-500">{messages.length} msgs</span>
      </div>

      <ul className="mb-3 max-h-60 space-y-2 overflow-auto pr-1">
        {!messages.length && (
          <li className="py-4 text-center text-sm text-slate-500">
            Be the first to say something 👋
          </li>
        )}
        {messages.map((m) => (
          <li key={m.id} className="slide-up text-sm">
            <span className="font-semibold text-emerald-400">{m.userName}</span>
            <span className="text-slate-500"> · </span>
            <span className="text-slate-200">{m.text}</span>
          </li>
        ))}
        <li ref={endRef} />
      </ul>

      <form onSubmit={send} className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Say something…"
          aria-label="Chat message"
          className="flex-1 rounded-xl bg-slate-800/80 px-3 py-2 text-sm outline-none ring-1 ring-white/5 focus:ring-2 focus:ring-emerald-500"
        />
        <button
          disabled={sending || !text.trim()}
          className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold transition active:scale-95 disabled:opacity-40"
        >
          {sending ? "…" : "Send"}
        </button>
      </form>
    </section>
  );
}