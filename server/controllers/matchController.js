const Match = require("../models/Match");
const Team = require("../models/Team");
const Score = require("../models/Score");
const { canScore } = require("../utils/permissions");

const withTeams = (query) => query.populate("teamA", "name").populate("teamB", "name");

// POST /api/matches/create
exports.createMatch = async (req, res) => {
  const { teamA, teamB, venue, matchDate } = req.body;

  const found = await Team.countDocuments({ _id: { $in: [teamA, teamB] } });
  if (found !== 2) return res.status(404).json({ message: "One of the teams does not exist" });

  const match = await Match.create({
    teamA, teamB, venue, matchDate, visibility: "public", createdBy: req.user._id,
  });
  res.status(201).json(await withTeams(Match.findById(match._id)));
};

// GET /api/matches/public — newest first, with the current score attached.
exports.getPublicMatches = async (req, res) => {
  const matches = await withTeams(Match.find({ visibility: "public" }).sort({ createdAt: -1 })).lean();
  const scores = await Score.find({ match: { $in: matches.map((m) => m._id) } })
    .select("match runs wickets overs balls target")
    .lean();
  const byMatch = new Map(scores.map((s) => [String(s.match), s]));

  res.json(matches.map((m) => ({ ...m, score: byMatch.get(String(m._id)) || null })));
};

// GET /api/matches/:id — public, so spectators can follow along.
// canScore tells the client whether to show the scoring controls.
exports.getMatch = async (req, res) => {
  const match = await withTeams(Match.findById(req.params.id)).lean();
  if (!match) return res.status(404).json({ message: "Match not found" });

  res.json({ ...match, canScore: await canScore(match, req.user) });
};

// Moves a match between states. Sends the error response itself and returns
// null when the change is not allowed; otherwise returns the saved match.
async function setStatus(req, res, from, to) {
  const match = await Match.findById(req.params.id);
  if (!match) {
    res.status(404).json({ message: "Match not found" });
    return null;
  }
  if (!(await canScore(match, req.user))) {
    res.status(403).json({ message: "Only the match creator or a team captain can do this" });
    return null;
  }
  if (!from.includes(match.status || "scheduled")) {
    res.status(400).json({ message: `Match is already ${match.status}` });
    return null;
  }

  match.status = to;
  await match.save();
  return match;
}

// PATCH /api/matches/start/:id
exports.startMatch = async (req, res) => {
  const match = await setStatus(req, res, ["scheduled"], "live");
  if (match) res.json(match);
};

// PATCH /api/matches/end/:id
exports.endMatch = async (req, res) => {
  const match = await setStatus(req, res, ["live"], "completed");
  if (!match) return;
  req.app.get("io")?.to(String(match._id)).emit("matchStatus", { status: match.status });
  res.json(match);
};
