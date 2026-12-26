export default function BallFeed({ balls }) {
  if (!balls.length) {
    return (
      <section className="card">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-widest text-slate-400">
          Ball by ball
        </h2>
        <div className="grid place-items-center py-8 text-center text-slate-500">
          <div className="text-3xl">🏏</div>
          <p className="mt-2 text-sm">Waiting for the first ball…</p>
        </div>
      </section>
    );
  }

  const colorFor = (b) => {
    if (b.wicket) return "bg-red-500 text-white";
    if (b.runs === 6) return "bg-purple-500 text-white";
    if (b.runs === 4) return "bg-blue-500 text-white";
    if (b.runs === 0) return "bg-slate-700 text-slate-300";
    return "bg-slate-600 text-slate-100";
  };

  return (
    <section aria-label="Ball by ball feed" className="card">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Ball by ball
        </h2>
        <span className="text-xs text-slate-500">{balls.length} balls</span>
      </div>

      <ul className="max-h-72 space-y-1.5 overflow-auto pr-1">
        {[...balls].reverse().slice(0, 60).map((b) => (
          <li
            key={b.seq}
            className="slide-up flex items-center gap-2 rounded-lg px-1.5 py-1 text-sm"
          >
            <span className="w-10 shrink-0 font-mono text-xs text-slate-500">
              {b.over}.{b.ballInOver}
            </span>
            <span
              className={
                "grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold " +
                colorFor(b)
              }
            >
              {b.wicket ? "W" : b.runs}
            </span>
            <span className="flex-1 truncate text-slate-300">
              {b.commentary || `${b.batter} vs ${b.bowler}`}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}