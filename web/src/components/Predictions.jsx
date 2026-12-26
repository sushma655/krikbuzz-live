import { useState } from "react";
import { api } from "../api.js";

export default function Predictions({ matchId, nextOver, innings, disabled }) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(null);

  const submit = async (bucket) => {
    setMsg("");
    setBusy(bucket);
    try {
      await api.predict(matchId, { innings, over: nextOver, bucket });
      setMsg(`Prediction locked for over ${nextOver} ✅`);
    } catch (e) {
      setMsg(e.message || "Could not submit");
    } finally {
      setBusy(null);
    }
  };

  const options = [
    { key: "0-5", label: "0-5", hint: "Tight over", color: "from-slate-600 to-slate-700" },
    { key: "6-10", label: "6-10", hint: "Steady", color: "from-emerald-600 to-emerald-700" },
    { key: "11+", label: "11+", hint: "Big over", color: "from-purple-600 to-purple-700" },
  ];

  return (
    <section aria-label="Predict next over" className="card">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Predict over {nextOver}
        </h2>
        <span className="text-xs text-slate-500">10 pts exact · 3 pts adjacent</span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {options.map((o) => (
          <button
            key={o.key}
            disabled={disabled || busy !== null}
            onClick={() => submit(o.key)}
            aria-label={`Predict ${o.key} runs`}
            className={`group relative overflow-hidden rounded-xl bg-gradient-to-b ${o.color} px-3 py-3 text-left font-semibold transition active:scale-95 disabled:opacity-40`}
          >
            <div className="text-lg">{o.label}</div>
            <div className="text-[11px] font-normal text-white/70">{o.hint}</div>
            {busy === o.key && (
              <span className="absolute inset-0 grid place-items-center bg-black/40 text-xs">
                …
              </span>
            )}
          </button>
        ))}
      </div>

      {msg && (
        <p role="status" className="mt-3 rounded-lg bg-slate-800/70 px-3 py-2 text-sm text-slate-200">
          {msg}
        </p>
      )}
    </section>
  );
}