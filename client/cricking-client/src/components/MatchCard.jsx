import { Link } from "react-router-dom";
import { formatDate, oversFromBalls } from "../lib/cricket";
import { Avatar, StatusBadge } from "./ui";

// One match in a list: teams, status, score (if any) and where to go next.
export default function MatchCard({ match, action }) {
  const status = match.status || "scheduled";
  const score = match.score;
  const href = status === "completed" ? `/scorecard/${match._id}` : `/live/${match._id}`;

  return (
    <div className="card card-hover flex flex-col p-5 animate-fade-up">
      <div className="mb-4 flex items-center justify-between">
        <StatusBadge status={status} />
        <span className="text-xs text-zinc-500">{formatDate(match.matchDate || match.createdAt)}</span>
      </div>

      <Link to={href} className="group flex-1">
        <div className="space-y-3">
          {[match.teamA, match.teamB].map((team, i) => (
            <div key={i} className="flex items-center gap-3">
              <Avatar name={team?.name} size="sm" />
              <span className="truncate font-semibold text-white group-hover:text-pitch-300">{team?.name || "Deleted team"}</span>
            </div>
          ))}
        </div>

        {score && (
          <p className="mt-4 flex items-baseline gap-2">
            <span className="num text-2xl font-bold text-white">{score.runs}/{score.wickets}</span>
            <span className="num text-sm text-zinc-500">({oversFromBalls(score.overs * 6 + score.balls)} ov)</span>
          </p>
        )}

        <p className="mt-3 truncate text-sm text-zinc-500">{match.venue}</p>
      </Link>

      {action && <div className="mt-5 flex gap-2">{action}</div>}
    </div>
  );
}
