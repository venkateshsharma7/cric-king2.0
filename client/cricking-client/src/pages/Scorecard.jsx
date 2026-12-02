import { Link, useParams } from "react-router-dom";
import { Avatar, Empty, Skeleton, StatusBadge } from "../components/ui";
import { economy, formatDate, oversFromBalls, runRate, strikeRate } from "../lib/cricket";
import useApi from "../lib/useApi";

function Table({ title, columns, rows, empty }) {
  return (
    <section className="card overflow-hidden">
      <h2 className="border-b border-white/[0.06] px-5 py-3.5 font-semibold text-white">{title}</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-[11px] uppercase tracking-wider text-zinc-500">
              {columns.map((c, i) => (
                <th key={c.key} scope="col" className={`px-5 py-3 font-medium ${i === 0 ? "text-left" : "text-right"}`}>{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={columns.length} className="px-5 py-8 text-center text-zinc-500">{empty}</td></tr>
            ) : (
              rows.map((row) => (
                <tr key={row._id} className="border-t border-white/[0.05] hover:bg-white/[0.02]">
                  {columns.map((c, i) => (
                    <td key={c.key} className={`px-5 py-3 ${i === 0 ? "text-left" : "num text-right text-zinc-300"}`}>{c.render(row)}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const BATTING = [
  {
    key: "name",
    label: "Batter",
    render: (p) => (
      <span className="font-medium text-white">
        {p.playerName}
        <span className="ml-2 text-xs font-normal text-zinc-500">{p.out ? "out" : "not out"}</span>
      </span>
    ),
  },
  { key: "r", label: "R", render: (p) => <span className="font-semibold text-white">{p.runs}</span> },
  { key: "b", label: "B", render: (p) => p.balls },
  { key: "4", label: "4s", render: (p) => p.fours },
  { key: "6", label: "6s", render: (p) => p.sixes },
  { key: "sr", label: "SR", render: (p) => strikeRate(p.runs, p.balls) },
];

const BOWLING = [
  { key: "name", label: "Bowler", render: (p) => <span className="font-medium text-white">{p.playerName}</span> },
  { key: "o", label: "O", render: (p) => oversFromBalls(p.balls) },
  { key: "r", label: "R", render: (p) => p.runs },
  { key: "w", label: "W", render: (p) => <span className="font-semibold text-white">{p.wickets}</span> },
  { key: "e", label: "Econ", render: (p) => economy(p.runs, p.balls) },
];

export default function Scorecard() {
  const { matchId } = useParams();
  const match = useApi(`/matches/${matchId}`);
  const card = useApi(`/scorecard/${matchId}`, { score: null, batsmen: [], bowlers: [] });

  if (match.loading || card.loading) {
    return <div className="container-page space-y-4 py-12"><Skeleton className="h-32" /><Skeleton className="h-64" /></div>;
  }
  if (match.error) {
    return <div className="container-page py-16"><Empty title="Match not found" action={<Link to="/matches" className="btn-secondary">All matches</Link>} /></div>;
  }

  const m = match.data;
  const { score, batsmen, bowlers } = card.data;
  const legalBalls = score ? score.overs * 6 + score.balls : 0;

  return (
    <div className="container-page py-10">
      <div className="mb-6 flex items-center justify-between text-sm">
        <Link to="/matches" className="text-zinc-400 hover:text-white">← Matches</Link>
        {m.status !== "completed" && <Link to={`/live/${matchId}`} className="btn-secondary px-3 py-1.5 text-xs">Live view</Link>}
      </div>

      <div className="card mb-6 flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-3">
            <StatusBadge status={m.status || "scheduled"} />
            <span className="text-xs text-zinc-500">{m.venue} · {formatDate(m.matchDate)}</span>
          </div>
          <h1 className="flex items-center gap-3 text-2xl font-bold tracking-tight text-white">
            <Avatar name={m.teamA?.name} size="sm" /> {m.teamA?.name}
            <span className="text-base font-normal text-zinc-600">vs</span>
            {m.teamB?.name}
          </h1>
        </div>
        <div className="text-right">
          <p className="num text-4xl font-bold text-white">{score?.runs ?? 0}/{score?.wickets ?? 0}</p>
          <p className="num text-sm text-zinc-500">
            {oversFromBalls(legalBalls)} ov · RR {runRate(score)} · Extras {score?.extras ?? 0}
          </p>
        </div>
      </div>

      <div className="space-y-6">
        <Table title="Batting" columns={BATTING} rows={batsmen} empty="No batting data yet" />
        <Table title="Bowling" columns={BOWLING} rows={bowlers} empty="No bowling data yet" />
      </div>
    </div>
  );
}
