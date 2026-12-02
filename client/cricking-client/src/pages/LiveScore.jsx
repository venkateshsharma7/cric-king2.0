import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { io } from "socket.io-client";
import { useToast } from "../components/Toast";
import { Avatar, BallChip, Empty, Skeleton, Spinner, StatusBadge } from "../components/ui";
import api, { errorMessage, SERVER_URL } from "../lib/api";
import { useAuth } from "../lib/auth";
import { chase, economy, formatDate, groupOvers, oversFromBalls, runRate, strikeRate } from "../lib/cricket";
import useApi from "../lib/useApi";

const PAD = [
  { ball: "0", label: "0", hint: "Dot" },
  { ball: "1", label: "1" },
  { ball: "2", label: "2" },
  { ball: "3", label: "3" },
  { ball: "4", label: "4", hint: "Four", tone: "bg-sky-500/15 text-sky-200 border-sky-500/30 hover:bg-sky-500/25" },
  { ball: "6", label: "6", hint: "Six", tone: "bg-amber-400/15 text-amber-200 border-amber-400/30 hover:bg-amber-400/25" },
  { ball: "W", label: "W", hint: "Wicket", tone: "bg-red-500/15 text-red-200 border-red-500/30 hover:bg-red-500/25" },
  { ball: "WD", label: "Wd", hint: "Wide +1" },
  { ball: "NB", label: "Nb", hint: "No-ball +1" },
];

// Subscribes to a match room. Viewers need no token; a scorer's token lets the
// server accept their balls. Returns the live score and connection state.
function useLiveMatch(matchId, token, onScore) {
  const [score, setScore] = useState(null);
  const [connected, setConnected] = useState(false);
  const [status, setStatus] = useState(null);
  const socketRef = useRef(null);
  const onScoreRef = useRef(onScore);
  useEffect(() => { onScoreRef.current = onScore; });

  useEffect(() => {
    const socket = io(SERVER_URL, { auth: { token }, transports: ["websocket", "polling"] });
    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("joinMatch", matchId);
    });
    socket.on("disconnect", () => setConnected(false));
    socket.on("scoreUpdated", (data) => {
      setScore(data);
      onScoreRef.current?.(data);
    });
    socket.on("matchStatus", (data) => setStatus(data.status));

    return () => {
      socket.emit("leaveMatch", matchId);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [matchId, token]);

  // Emits an event and resolves with the server's acknowledgement.
  const send = useCallback((event, payload) => new Promise((resolve) => {
    const socket = socketRef.current;
    if (!socket?.connected) return resolve({ ok: false, message: "Not connected yet" });
    socket.timeout(10000).emit(event, { matchId, ...payload }, (err, res) =>
      resolve(err ? { ok: false, message: "The server didn't respond" } : res));
  }), [matchId]);

  return { score, connected, status, send };
}

function Scoreboard({ match, score }) {
  const c = chase(score);
  const legalBalls = score ? score.overs * 6 + score.balls : 0;
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-3 text-xs text-zinc-500">
        <span className="truncate">{match.venue} · {formatDate(match.matchDate)}</span>
        <StatusBadge status={match.status || "scheduled"} />
      </div>
      <div className="grid gap-6 p-6 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <div className="mb-4 flex items-center gap-3 text-sm">
            <Avatar name={match.teamA?.name} size="sm" />
            <span className="font-semibold text-white">{match.teamA?.name}</span>
            <span className="text-zinc-600">vs</span>
            <span className="text-zinc-400">{match.teamB?.name}</span>
          </div>
          <p className="flex items-baseline gap-3">
            <span className="num text-6xl font-bold tracking-tight text-white sm:text-7xl">
              {score?.runs ?? 0}<span className="text-zinc-500">/</span>{score?.wickets ?? 0}
            </span>
            <span className="num text-lg text-zinc-500">{oversFromBalls(legalBalls)} ov</span>
          </p>
          {c && (
            <p className="mt-3 text-sm text-zinc-300">
              {c.won ? (
                <span className="font-semibold text-pitch-400">Target reached</span>
              ) : (
                <>Need <span className="num font-semibold text-white">{c.need}</span> from <span className="num font-semibold text-white">{c.ballsLeft}</span> balls</>
              )}
            </p>
          )}
        </div>
        <dl className="grid grid-cols-3 gap-6 text-right sm:grid-cols-1 sm:gap-3">
          {[
            ["CRR", runRate(score)],
            ["Target", score?.target ?? "–"],
            ["RRR", c?.rrr ?? "–"],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-[11px] uppercase tracking-wider text-zinc-500">{k}</dt>
              <dd className="num text-lg font-semibold text-white">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function AtTheCrease({ score, card }) {
  const find = (list, name) => list.find((p) => p.playerName === name);
  const batters = [score?.striker, score?.nonStriker].filter(Boolean);
  const bowler = score?.bowler ? find(card.bowlers, score.bowler) : null;

  return (
    <div className="card p-5">
      <p className="label">At the crease</p>
      {batters.length === 0 ? (
        <p className="text-sm text-zinc-500">Waiting for batters</p>
      ) : (
        <ul className="space-y-2">
          {batters.map((name) => {
            const b = find(card.batsmen, name);
            return (
              <li key={name} className="flex items-center justify-between text-sm">
                <span className="text-white">{name}{name === score.striker && <span className="ml-1 text-pitch-400">*</span>}</span>
                <span className="num text-zinc-300">{b?.runs ?? 0} <span className="text-zinc-500">({b?.balls ?? 0})</span></span>
              </li>
            );
          })}
        </ul>
      )}
      <p className="label mt-5">Bowling</p>
      {score?.bowler ? (
        <div className="flex items-center justify-between text-sm">
          <span className="text-white">{score.bowler}</span>
          <span className="num text-zinc-300">
            {oversFromBalls(bowler?.balls)}-{bowler?.runs ?? 0}-{bowler?.wickets ?? 0}
            <span className="ml-2 text-zinc-500">econ {economy(bowler?.runs, bowler?.balls)}</span>
          </span>
        </div>
      ) : (
        <p className="text-sm text-zinc-500">New over, waiting for the bowler</p>
      )}
      {card.batsmen.length > 0 && (
        <p className="mt-5 text-xs text-zinc-500">
          Top scorer:{" "}
          {(() => {
            const top = [...card.batsmen].sort((a, b) => b.runs - a.runs)[0];
            return <span className="num text-zinc-300">{top.playerName} {top.runs} ({top.balls}) · SR {strikeRate(top.runs, top.balls)}</span>;
          })()}
        </p>
      )}
    </div>
  );
}

function Overs({ history }) {
  const { completed, current } = groupOvers(history);
  const recent = completed.slice(-4).reverse();
  const total = (over) => over.reduce((sum, b) => sum + (/^\d$/.test(b) ? Number(b) : b === "WD" || b === "NB" ? 1 : 0), 0);
  return (
    <div className="card p-5">
      <p className="label">This over</p>
      <div className="flex min-h-9 flex-wrap gap-2">
        {current.length ? current.map((b, i) => <BallChip key={i} ball={b} />) : <span className="text-sm text-zinc-500">New over</span>}
      </div>
      {recent.length > 0 && (
        <>
          <p className="label mt-5">Previous overs</p>
          <ul className="space-y-2.5">
            {recent.map((over, i) => (
              <li key={i} className="flex items-center gap-3">
                <span className="num w-9 shrink-0 text-xs text-zinc-500">Ov {completed.length - i}</span>
                <span className="flex flex-wrap gap-1">{over.map((b, j) => <BallChip key={j} ball={b} size="sm" />)}</span>
                <span className="num ml-auto text-sm text-zinc-300">{total(over)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function ScorerPanel({ score, send, onEnd }) {
  const toast = useToast();
  const [players, setPlayers] = useState({ striker: "", nonStriker: "", bowler: "" });
  const [target, setTarget] = useState("");
  const [busy, setBusy] = useState(false);

  // When the server moves players (strike change, wicket, new over), mirror it here.
  const [synced, setSynced] = useState(score);
  if (score && score !== synced) {
    setSynced(score);
    setPlayers({ striker: score.striker, nonStriker: score.nonStriker, bowler: score.bowler });
  }

  const set = (key) => (e) => setPlayers((p) => ({ ...p, [key]: e.target.value }));
  const ready = players.striker.trim() && players.nonStriker.trim() && players.bowler.trim();

  async function record(ball) {
    setBusy(true);
    const res = await send("recordBall", { ball, ...players });
    setBusy(false);
    if (!res.ok) toast.error(res.message);
  }

  async function saveTarget(e) {
    e.preventDefault();
    const res = await send("setTarget", { target: target === "" ? null : Number(target) });
    if (res.ok) toast.success(target ? `Target set to ${target}` : "Target cleared");
    else toast.error(res.message);
  }

  return (
    <div className="card border-pitch-500/20 p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="font-semibold text-white">Scorer</p>
        <span className="text-xs text-zinc-500">Only you can see this panel</span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[["striker", "Striker"], ["nonStriker", "Non-striker"], ["bowler", "Bowler"]].map(([key, label]) => (
          <div key={key}>
            <label htmlFor={key} className="label">{label}</label>
            <input id={key} className="input" maxLength={40} value={players[key]} onChange={set(key)} placeholder="Name" />
          </div>
        ))}
      </div>
      {!ready && <p className="mt-2 text-xs text-amber-300/90">Enter both batters and the bowler to score.</p>}

      <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-9">
        {PAD.map((p) => (
          <button
            key={p.ball}
            type="button"
            disabled={!ready || busy}
            onClick={() => record(p.ball)}
            title={p.hint}
            className={`num flex h-14 flex-col items-center justify-center rounded-xl border text-lg font-bold transition active:scale-95 disabled:opacity-40 ${
              p.tone || "border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.09]"
            }`}
          >
            {p.label}
            {p.hint && <span className="font-sans text-[10px] font-medium opacity-70">{p.hint}</span>}
          </button>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-end gap-2 border-t border-white/[0.06] pt-5">
        <form onSubmit={saveTarget} className="flex items-end gap-2">
          <div>
            <label htmlFor="target" className="label">Target</label>
            <input id="target" type="number" min="1" className="input w-28" placeholder={score?.target ?? "None"} value={target} onChange={(e) => setTarget(e.target.value)} />
          </div>
          <button type="submit" className="btn-secondary">Set</button>
        </form>
        <button type="button" className="btn-danger ml-auto" onClick={onEnd}>End match</button>
      </div>
    </div>
  );
}

export default function LiveScore() {
  const { matchId } = useParams();
  const { token } = useAuth();
  const toast = useToast();
  const { data: match, loading, error, reload } = useApi(`/matches/${matchId}`);
  const [card, setCard] = useState({ batsmen: [], bowlers: [] });
  const [starting, setStarting] = useState(false);

  // Player figures come from the scorecard, refreshed after every ball.
  const refreshCard = useCallback(async () => {
    try {
      const res = await api.get(`/scorecard/${matchId}`);
      setCard({ batsmen: res.data.batsmen || [], bowlers: res.data.bowlers || [] });
    } catch { /* the scoreboard still works without player figures */ }
  }, [matchId]);

  const { score, connected, status: liveStatus, send } = useLiveMatch(matchId, token, refreshCard);

  if (loading) {
    return <div className="container-page space-y-4 py-12"><Skeleton className="h-64" /><Skeleton className="h-40" /></div>;
  }
  if (error || !match) {
    return (
      <div className="container-page py-16">
        <Empty title="Match not found" action={<Link to="/matches" className="btn-secondary">All matches</Link>}>{error}</Empty>
      </div>
    );
  }

  const status = liveStatus || match.status || "scheduled";
  const view = { ...match, status };

  async function start() {
    setStarting(true);
    try {
      await api.patch(`/matches/start/${matchId}`);
      toast.success("Match is live");
      await reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setStarting(false);
    }
  }

  async function end() {
    if (!window.confirm("End this match? Scoring will be locked.")) return;
    try {
      await api.patch(`/matches/end/${matchId}`);
      toast.success("Match completed");
      await reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  return (
    <div className="container-page py-10">
      <div className="mb-6 flex items-center justify-between text-sm">
        <Link to="/matches" className="text-zinc-400 hover:text-white">← Matches</Link>
        <div className="flex items-center gap-4">
          <span className={`flex items-center gap-2 text-xs ${connected ? "text-pitch-400" : "text-zinc-500"}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${connected ? "bg-pitch-400" : "bg-zinc-600"}`} />
            {connected ? "Live updates on" : "Connecting…"}
          </span>
          <Link to={`/scorecard/${matchId}`} className="btn-secondary px-3 py-1.5 text-xs">Full scorecard</Link>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <Scoreboard match={view} score={score} />

          {status === "scheduled" && (
            <div className="card flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-zinc-400">This match hasn't started yet.</p>
              {match.canScore && (
                <button type="button" className="btn-primary" disabled={starting} onClick={start}>
                  {starting && <Spinner />} Start match
                </button>
              )}
            </div>
          )}

          {status === "live" && match.canScore && <ScorerPanel score={score} send={send} onEnd={end} />}

          {status === "completed" && (
            <div className="card flex items-center justify-between p-5">
              <p className="text-sm text-zinc-400">This match is over.</p>
              <Link to={`/scorecard/${matchId}`} className="btn-primary">View scorecard</Link>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <AtTheCrease score={score} card={card} />
          <Overs history={score?.history || []} />
        </div>
      </div>
    </div>
  );
}
