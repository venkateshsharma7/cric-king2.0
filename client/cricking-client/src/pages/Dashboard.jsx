import { Link } from "react-router-dom";
import MatchCard from "../components/MatchCard";
import { Avatar, Empty, PageHeader, Skeleton, Stat } from "../components/ui";
import { useAuth } from "../lib/auth";
import useApi from "../lib/useApi";

export default function Dashboard() {
  const { user } = useAuth();
  const teams = useApi("/teams", []);
  const matches = useApi("/matches/public", []);
  const grounds = useApi("/grounds", []);

  const loading = teams.loading || matches.loading || grounds.loading;
  const myTeam = teams.data.find((t) => t.players?.some((p) => p._id === user._id));
  const live = matches.data.filter((m) => m.status === "live");
  const recent = matches.data.slice(0, 6);

  return (
    <div className="container-page py-12">
      <PageHeader
        eyebrow="Dashboard"
        title={`Hey, ${user.name.split(" ")[0]}`}
        description="Your team, live action and what's coming up."
        action={<Link to="/matches" className="btn-primary">New match</Link>}
      />

      <div className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {loading ? (
          [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)
        ) : (
          <>
            <Stat label="Live now" value={live.length} accent={live.length > 0} />
            <Stat label="Matches" value={matches.data.length} />
            <Stat label="Teams" value={teams.data.length} />
            <Stat label="Grounds" value={grounds.data.length} />
          </>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <section>
          <h2 className="mb-4 text-lg font-semibold text-white">{live.length ? "Live and recent" : "Recent matches"}</h2>
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2">{[0, 1].map((i) => <Skeleton key={i} className="h-52" />)}</div>
          ) : recent.length ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {[...live, ...recent.filter((m) => m.status !== "live")].slice(0, 6).map((m) => <MatchCard key={m._id} match={m} />)}
            </div>
          ) : (
            <Empty title="No matches yet" action={<Link to="/matches" className="btn-primary">Create a match</Link>}>
              Set up a fixture between two teams and start scoring.
            </Empty>
          )}
        </section>

        <aside>
          <h2 className="mb-4 text-lg font-semibold text-white">Your team</h2>
          {loading ? (
            <Skeleton className="h-48" />
          ) : myTeam ? (
            <div className="card p-5">
              <div className="flex items-center gap-3">
                <Avatar name={myTeam.name} size="lg" />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">{myTeam.name}</p>
                  <p className="text-xs text-zinc-500">
                    {myTeam.captain?._id === user._id ? "You're the captain" : `Captain: ${myTeam.captain?.name}`}
                  </p>
                </div>
              </div>
              <ul className="mt-5 space-y-2.5 border-t border-white/[0.06] pt-4">
                {myTeam.players.map((p) => (
                  <li key={p._id} className="flex items-center gap-2.5 text-sm text-zinc-300">
                    <Avatar name={p.name} size="sm" />
                    <span className="truncate">{p.name}</span>
                    {p._id === myTeam.captain?._id && <span className="ml-auto text-[11px] font-semibold text-pitch-400">C</span>}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <Empty title="You're not in a team" action={<Link to="/teams" className="btn-secondary">Browse teams</Link>}>
              Create one or join an existing squad.
            </Empty>
          )}
        </aside>
      </div>
    </div>
  );
}
