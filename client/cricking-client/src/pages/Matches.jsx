import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import MatchCard from "../components/MatchCard";
import { useToast } from "../components/Toast";
import { Empty, PageHeader, SkeletonGrid, Spinner } from "../components/ui";
import api, { errorMessage } from "../lib/api";
import { useAuth } from "../lib/auth";
import useApi from "../lib/useApi";

const FILTERS = ["all", "live", "scheduled", "completed"];
const today = () => new Date().toISOString().slice(0, 10);

function CreateMatch({ teams, onClose }) {
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ teamA: "", teamB: "", venue: "", matchDate: today() });
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const sameTeam = form.teamA && form.teamA === form.teamB;
  const ready = form.teamA && form.teamB && !sameTeam && form.venue.trim().length >= 2;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.post("/matches/create", form);
      toast.success("Match created");
      navigate(`/live/${res.data._id}`);
    } catch (err) {
      toast.error(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card mb-10 grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_160px_auto] lg:items-end animate-fade-up">
      {["teamA", "teamB"].map((key, i) => (
        <div key={key}>
          <label htmlFor={key} className="label">{i === 0 ? "Home team" : "Away team"}</label>
          <select id={key} className="input" value={form[key]} onChange={set(key)}>
            <option value="">Select team</option>
            {teams.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
          </select>
        </div>
      ))}
      <div>
        <label htmlFor="venue" className="label">Venue</label>
        <input id="venue" className="input" placeholder="Ground name" value={form.venue} onChange={set("venue")} />
      </div>
      <div>
        <label htmlFor="date" className="label">Date</label>
        <input id="date" type="date" className="input" value={form.matchDate} onChange={set("matchDate")} />
      </div>
      <div className="flex gap-2">
        <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={!ready || busy}>{busy && <Spinner />} Create</button>
      </div>
      {sameTeam && <p className="text-sm text-red-300 sm:col-span-2">Pick two different teams.</p>}
    </form>
  );
}

export default function Matches() {
  const { signedIn } = useAuth();
  const { data: matches, loading, error, reload } = useApi("/matches/public", []);
  const { data: teams } = useApi("/teams", []);
  const [filter, setFilter] = useState("all");
  const [creating, setCreating] = useState(false);

  const counts = Object.fromEntries(FILTERS.map((f) => [f, f === "all" ? matches.length : matches.filter((m) => (m.status || "scheduled") === f).length]));
  const shown = filter === "all" ? matches : matches.filter((m) => (m.status || "scheduled") === filter);

  return (
    <div className="container-page py-12">
      <PageHeader
        eyebrow="Matches"
        title="Fixtures and results"
        description="Open a match to follow it live. Captains and the match creator can score."
        action={
          signedIn ? (
            !creating && <button type="button" className="btn-primary" onClick={() => setCreating(true)}>New match</button>
          ) : (
            <Link to="/login" className="btn-secondary">Sign in to create</Link>
          )
        }
      />

      {creating && <CreateMatch teams={teams} onClose={() => setCreating(false)} />}

      <div className="mb-6 flex gap-1 overflow-x-auto rounded-xl border border-white/[0.07] bg-ink-900/60 p-1 sm:w-fit" role="tablist">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            role="tab"
            aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium capitalize transition ${
              filter === f ? "bg-white/[0.08] text-white" : "text-zinc-400 hover:text-white"
            }`}
          >
            {f}
            <span className="num text-xs text-zinc-500">{counts[f]}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <SkeletonGrid className="h-56" />
      ) : error ? (
        <Empty title="Couldn't load matches" action={<button type="button" className="btn-secondary" onClick={reload}>Try again</button>}>{error}</Empty>
      ) : shown.length === 0 ? (
        <Empty title={filter === "all" ? "No matches yet" : `No ${filter} matches`}>
          {signedIn ? "Create a match to get started." : "Check back soon."}
        </Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((m) => <MatchCard key={m._id} match={m} />)}
        </div>
      )}
    </div>
  );
}
