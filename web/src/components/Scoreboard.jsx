export default function Scoreboard({ match, balls }) {
  if (!match) {
    return (
      <div className="card animate-pulse">
        <div className="h-4 w-40 rounded bg-slate-700" />
        <div className="mt-3 h-10 w-32 rounded bg-slate-700" />
        <div className="mt-3 h-4 w-24 rounded bg-slate-700" />
      </div>
    );
  }

  const last = balls[balls.length - 1];
  const rr = match.runRate;

  return (
    <section aria-label="Live scoreboard" className="card relative overflow-hidden">
      {/* top glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-emerald-500/20 blur-3xl" />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="live-dot" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Live
          </span>
        </div>
        <span className="text-xs text-slate-400">{match.title}</span>
      </div>

      <div className="mt-3 flex items-end justify-between">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-black tracking-tight" data-testid="score">
              {match.runs}
              <span className="text-slate-500">/</span>
              {match.wickets}
            </span>
          </div>
          <div className="mt-1 text-sm text-slate-400">
            {match.overs} overs · RR{" "}
            <span className="font-semibold text-slate-200">{rr}</span>
          </div>
        </div>

        <div className="text-right">
          <div className="text-xs uppercase text-slate-500">Last ball</div>
          {last ? (
            <div className="mt-1 flex items-center justify-end gap-2">
              <span
                className={
                  "grid h-9 w-9 place-items-center rounded-xl text-sm font-bold shadow " +
                  (last.wicket
                    ? "bg-red-500 text-white"
                    : last.runs === 6
                    ? "bg-purple-500 text-white"
                    : last.runs === 4
                    ? "bg-blue-500 text-white"
                    : "bg-slate-700 text-slate-200")
                }
              >
                {last.wicket ? "W" : last.runs}
              </span>
            </div>
          ) : (
            <div className="text-sm text-slate-500">—</div>
          )}
        </div>
      </div>

      {last && (
        <p
          aria-live="polite"
          className="mt-3 rounded-lg bg-slate-800/60 px-3 py-2 text-sm text-emerald-200 slide-up"
        >
          {last.commentary || "…"}
        </p>
      )}
    </section>
  );
}