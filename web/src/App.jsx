import { useEffect, useMemo, useRef, useState } from "react";
import { AuthProvider, useAuth } from "./auth.jsx";
import { api } from "./api.js";
import { connectMatch } from "./socket.js";
import Scoreboard from "./components/Scoreboard.jsx";
import BallFeed from "./components/BallFeed.jsx";
import Predictions from "./components/Predictions.jsx";
import Leaderboard from "./components/Leaderboard.jsx";
import Chat from "./components/Chat.jsx";
import AskMatch from "./components/AskMatch.jsx";

function AuthScreen() {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      if (mode === "login") await login(email, password);
      else await signup(email, password, name);
    } catch (e2) {
      setErr(e2.message || "Auth failed");
    }
  };

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-2xl shadow-lg shadow-emerald-900/40">
            🏏
          </div>
          <h1 className="text-2xl font-black tracking-tight">Krikbuzz Live</h1>
          <p className="mt-1 text-sm text-slate-400">
            Real-time cricket match centre with AI
          </p>
        </div>

        <form onSubmit={submit} className="card space-y-3">
          {mode === "signup" && (
            <input
              className="w-full rounded-xl bg-slate-800/80 px-3 py-2.5 text-sm outline-none ring-1 ring-white/5 focus:ring-2 focus:ring-emerald-500"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}
          <input
            className="w-full rounded-xl bg-slate-800/80 px-3 py-2.5 text-sm outline-none ring-1 ring-white/5 focus:ring-2 focus:ring-emerald-500"
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className="w-full rounded-xl bg-slate-800/80 px-3 py-2.5 text-sm outline-none ring-1 ring-white/5 focus:ring-2 focus:ring-emerald-500"
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {err && <p className="text-sm text-red-400">{err}</p>}
          <button className="w-full rounded-xl bg-emerald-600 py-2.5 font-semibold transition active:scale-[.98]">
            {mode === "login" ? "Log in" : "Sign up"}
          </button>
          <button
            type="button"
            onClick={() => setMode(mode === "login" ? "signup" : "login")}
            className="w-full text-sm text-slate-400 hover:text-slate-200"
          >
            {mode === "login"
              ? "Need an account? Sign up"
              : "Have an account? Log in"}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-slate-500">
          Admin demo: admin@krikbuzz.dev / admin123
        </p>
      </div>
    </main>
  );
}

function MatchCentre() {
  const { user, logout } = useAuth();
  const [match, setMatch] = useState(null);
  const [balls, setBalls] = useState([]);
  const [chat, setChat] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [error, setError] = useState("");
  const [connected, setConnected] = useState(false);
  const [tab, setTab] = useState("live");
  const matchId = "demo";
  const lastSeqRef = useRef(0);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const m = await api.matches();
        const demo = m.matches.find((x) => x.id === matchId) || m.matches[0];
        if (mounted) setMatch(demo);
        const b = await api.balls(matchId, 0);
        if (mounted) {
          setBalls(b.balls);
          lastSeqRef.current = b.balls.at(-1)?.seq || 0;
        }
        const lb = await api.leaderboard(matchId);
        if (mounted) setLeaderboard(lb.leaderboard);
      } catch {
        setError("Could not load match");
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const socket = connectMatch(matchId, lastSeqRef.current, {
      onBall: (b) => {
        setBalls((prev) => {
          if (prev.some((x) => x.seq === b.seq)) {
            return prev.map((x) => (x.seq === b.seq ? { ...x, ...b } : x));
          }
          lastSeqRef.current = Math.max(lastSeqRef.current, b.seq);
          return [...prev, b];
        });
        setMatch((m) => {
          if (!m) return m;
          return {
            ...m,
            runs: m.runs + b.runs + (b.extras || 0),
            wickets: m.wickets + (b.wicket ? 1 : 0),
          };
        });
      },
      onChat: (m) => setChat((prev) => [...prev.slice(-100), m]),
      onLeaderboard: (l) => setLeaderboard(l),
      onConnect: () => setConnected(true),
      onDisconnect: () => setConnected(false),
    });
    return () => socket.disconnect();
  }, []);

  const nextOver = useMemo(() => {
    const last = balls.at(-1);
    if (!last) return 0;
    const legal = !(last.extraType === "wide" || last.extraType === "noball");
    if (legal && last.ballInOver >= 6) return last.over + 1;
    return last.over;
  }, [balls]);

  const nextInnings = balls.at(-1)?.innings || 1;

  const tabs = [
    { key: "live", label: "Live" },
    { key: "predict", label: "Predict" },
    { key: "chat", label: "Chat" },
    { key: "ask", label: "Ask AI" },
  ];

  return (
    <div className="mx-auto min-h-screen max-w-md pb-24">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-white/5 bg-[#070b14]/80 px-4 py-3 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-sm">
              🏏
            </span>
            <span className="font-black tracking-tight">Krikbuzz</span>
            {!connected && (
              <span className="rounded-full bg-yellow-500/20 px-2 py-0.5 text-[10px] font-semibold text-yellow-300">
                reconnecting…
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="max-w-[80px] truncate">{user?.name}</span>
            <button
              onClick={logout}
              className="rounded-lg bg-slate-800 px-2 py-1 text-slate-300 hover:bg-slate-700"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="space-y-3 px-4 pt-4">
        {error && (
          <div className="rounded-xl bg-red-900/40 px-3 py-2 text-sm text-red-200 ring-1 ring-red-700/40">
            {error}
          </div>
        )}

        {tab === "live" && (
          <>
            <Scoreboard match={match} balls={balls} />
            <BallFeed balls={balls} />
            <Leaderboard rows={leaderboard} />
          </>
        )}

        {tab === "predict" && (
          <>
            <Predictions
              matchId={matchId}
              nextOver={nextOver}
              innings={nextInnings}
            />
            <Leaderboard rows={leaderboard} />
          </>
        )}

        {tab === "chat" && (
          <Chat
            matchId={matchId}
            messages={chat}
            onError={(e) => setError(e)}
          />
        )}

        {tab === "ask" && <AskMatch matchId={matchId} />}
      </main>

      {/* Bottom tab bar */}
      <nav
        aria-label="Primary"
        className="fixed bottom-0 left-1/2 z-30 w-full max-w-md -translate-x-1/2 border-t border-white/5 bg-[#070b14]/90 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"
      >
        <div className="flex">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              aria-current={tab === t.key ? "page" : undefined}
              className={
                "flex-1 py-3 text-xs font-semibold transition " +
                (tab === t.key
                  ? "text-emerald-400"
                  : "text-slate-500 hover:text-slate-300")
              }
            >
              {t.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}

function Shell() {
  const { user } = useAuth();
  return user ? <MatchCentre /> : <AuthScreen />;
}