import { useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "../components/Toast";
import { Avatar, Badge, Empty, PageHeader, SkeletonGrid, Spinner } from "../components/ui";
import api, { errorMessage } from "../lib/api";
import { useAuth } from "../lib/auth";
import useApi from "../lib/useApi";

export default function Teams() {
  const { signedIn, user } = useAuth();
  const toast = useToast();
  const { data: teams, loading, error, reload } = useApi("/teams", []);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(null);

  const myTeam = signedIn ? teams.find((t) => t.players?.some((p) => p._id === user._id)) : null;

  async function createTeam(e) {
    e.preventDefault();
    setBusy("create");
    try {
      await api.post("/teams/create", { name });
      toast.success(`${name} created. You're the captain.`);
      setName("");
      await reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  async function joinTeam(team) {
    setBusy(team._id);
    try {
      await api.post("/teams/join", { teamId: team._id });
      toast.success(`You joined ${team.name}`);
      await reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="container-page py-12">
      <PageHeader eyebrow="Teams" title="Squads" description="Every player belongs to one team. Captains can create and score matches." />

      {signedIn && !myTeam && (
        <form onSubmit={createTeam} className="card mb-10 flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label htmlFor="team-name" className="label">Create a team</label>
            <input id="team-name" className="input" placeholder="e.g. Hyderabad Warriors" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <button type="submit" className="btn-primary" disabled={name.trim().length < 2 || busy === "create"}>
            {busy === "create" && <Spinner />} Create team
          </button>
        </form>
      )}

      {!signedIn && (
        <p className="mb-8 text-sm text-zinc-400">
          <Link to="/login" className="font-medium text-pitch-400 hover:text-pitch-300">Sign in</Link> to create or join a team.
        </p>
      )}

      {loading ? (
        <SkeletonGrid />
      ) : error ? (
        <Empty title="Couldn't load teams" action={<button type="button" className="btn-secondary" onClick={reload}>Try again</button>}>{error}</Empty>
      ) : teams.length === 0 ? (
        <Empty title="No teams yet">Be the first to create one.</Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => {
            const mine = myTeam?._id === team._id;
            return (
              <div key={team._id} className={`card card-hover flex flex-col p-5 animate-fade-up ${mine ? "border-pitch-500/30" : ""}`}>
                <div className="flex items-center gap-3">
                  <Avatar name={team.name} size="lg" />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-white">{team.name}</p>
                    <p className="text-xs text-zinc-500">Captain · {team.captain?.name || "—"}</p>
                  </div>
                  {mine && <span className="ml-auto"><Badge tone="green">Your team</Badge></span>}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
                  <div className="flex -space-x-2">
                    {team.players?.slice(0, 5).map((p) => (
                      <span key={p._id} title={p.name} className="rounded-xl ring-2 ring-ink-900"><Avatar name={p.name} size="sm" /></span>
                    ))}
                  </div>
                  <span className="num text-sm text-zinc-400">{team.players?.length || 0} {team.players?.length === 1 ? "player" : "players"}</span>
                </div>

                {signedIn && !myTeam && (
                  <button type="button" className="btn-secondary mt-4 w-full" disabled={busy === team._id} onClick={() => joinTeam(team)}>
                    {busy === team._id && <Spinner />} Join team
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
