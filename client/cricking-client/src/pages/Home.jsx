import { Link } from "react-router-dom";
import MatchCard from "../components/MatchCard";
import { BallChip, Skeleton } from "../components/ui";
import { useAuth } from "../lib/auth";
import useApi from "../lib/useApi";

const FEATURES = [
  {
    title: "Ball-by-ball, in real time",
    body: "The scorer taps once per delivery. Every viewer's scoreboard updates instantly over WebSockets, no refresh.",
  },
  {
    title: "Server-side scoring rules",
    body: "Strike rotation, overs, extras and bowler figures are computed on the server, so every screen agrees.",
  },
  {
    title: "Teams and ground bookings",
    body: "Build a squad, find a turf and book a slot. Overlapping bookings are rejected automatically.",
  },
];

// A static scoreboard preview for the hero, styled like the real live page.
function HeroScoreboard() {
  return (
    <div className="card relative overflow-hidden p-6 shadow-glow sm:p-7">
      <div className="mb-6 flex items-center justify-between text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-red-300">
          <span className="h-1.5 w-1.5 rounded-full bg-red-400" /> Live preview
        </span>
        <span className="text-zinc-500">T20 · Hyderabad Turf Arena</span>
      </div>
      <p className="text-sm text-zinc-400">Hyderabad Warriors</p>
      <p className="mt-1 flex items-baseline gap-3">
        <span className="num text-5xl font-bold text-white">142/4</span>
        <span className="num text-zinc-500">16.3 ov</span>
      </p>
      <div className="mt-5 grid grid-cols-3 gap-3 border-y border-white/[0.06] py-4 text-center">
        {[["CRR", "8.61"], ["Target", "171"], ["RRR", "8.29"]].map(([k, v]) => (
          <div key={k}>
            <p className="text-[11px] uppercase tracking-wider text-zinc-500">{k}</p>
            <p className="num mt-1 font-semibold text-white">{v}</p>
          </div>
        ))}
      </div>
      <p className="mb-3 mt-5 text-[11px] uppercase tracking-wider text-zinc-500">This over</p>
      <div className="flex gap-2">
        {["1", "4", "0", "6"].map((b, i) => <BallChip key={i} ball={b} />)}
      </div>
    </div>
  );
}

export default function Home() {
  const { signedIn } = useAuth();
  const { data: matches, loading } = useApi("/matches/public", []);
  const live = matches.filter((m) => m.status === "live");
  const featured = (live.length ? live : matches).slice(0, 3);

  return (
    <>
      <section className="container-page grid items-center gap-12 pb-20 pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:pt-24">
        <div className="animate-fade-up">
          <p className="eyebrow mb-5">Local cricket, properly scored</p>
          <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl">
            Every run, live.<br />
            <span className="text-zinc-500">For everyone watching.</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-zinc-400">
            CricKing runs your local game end to end: build a team, book a ground,
            then score the match ball by ball while friends follow the live scoreboard from anywhere.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to={signedIn ? "/matches" : "/register"} className="btn-primary px-5 py-3">
              {signedIn ? "Go to matches" : "Start scoring free"}
            </Link>
            <Link to="/matches" className="btn-secondary px-5 py-3">Watch live matches</Link>
          </div>
        </div>
        <HeroScoreboard />
      </section>

      <section className="container-page pb-20">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="eyebrow mb-2">{live.length ? "Happening now" : "Latest"}</p>
            <h2 className="text-2xl font-bold tracking-tight text-white">{live.length ? "Live matches" : "Recent matches"}</h2>
          </div>
          <Link to="/matches" className="text-sm font-medium text-zinc-400 hover:text-white">View all →</Link>
        </div>
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-52" />)}
          </div>
        ) : featured.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((m) => <MatchCard key={m._id} match={m} />)}
          </div>
        ) : (
          <p className="text-sm text-zinc-500">No matches yet. Create the first one.</p>
        )}
      </section>

      <section className="container-page pb-24">
        <div className="grid gap-4 md:grid-cols-3">
          {FEATURES.map((f, i) => (
            <div key={f.title} className="card p-6">
              <p className="num mb-4 text-sm text-pitch-400">0{i + 1}</p>
              <h3 className="font-semibold text-white">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{f.body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
