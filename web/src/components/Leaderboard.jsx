export default function Leaderboard({ rows }) {
  return (
    <section aria-label="Leaderboard" className="card">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Leaderboard
        </h2>
        <span className="text-xs text-slate-500">top 50</span>
      </div>

      {!rows?.length ? (
        <div className="grid place-items-center py-6 text-center text-slate-500">
          <div className="text-2xl">🏆</div>
          <p className="mt-1 text-sm">No predictions scored yet.</p>
        </div>
      ) : (
        <ol className="space-y-1.5">
          {rows.map((r, i) => (
            <li
              key={r.userId}
              className="flex items-center justify-between rounded-lg bg-slate-800/50 px-3 py-2 text-sm"
            >
              <div className="flex items-center gap-2">
                <span
                  className={
                    "grid h-6 w-6 place-items-center rounded-full text-xs font-bold " +
                    (i === 0
                      ? "bg-amber-400 text-black"
                      : i === 1
                      ? "bg-slate-300 text-black"
                      : i === 2
                      ? "bg-amber-700 text-white"
                      : "bg-slate-700 text-slate-300")
                  }
                >
                  {i + 1}
                </span>
                <span className="font-medium">{r.name}</span>
              </div>
              <span className="font-bold text-emerald-400">{r.points} pts</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}