const Team = require("../models/Team");

// Public team data: names only. Emails are never exposed to other users.
const withPeople = (query) => query.populate("captain", "name").populate("players", "name");

// POST /api/teams/create — the creator becomes captain and first player.
exports.createTeam = async (req, res) => {
  const { name } = req.body;

  if (await Team.exists({ players: req.user._id })) {
    return res.status(400).json({ message: "You are already in a team" });
  }
  if (await Team.exists({ name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") })) {
    return res.status(409).json({ message: "A team with this name already exists" });
  }

  const team = await Team.create({ name, captain: req.user._id, players: [req.user._id] });
  res.status(201).json(await withPeople(Team.findById(team._id)));
};

// POST /api/teams/join — a player can belong to one team at a time.
exports.joinTeam = async (req, res) => {
  const team = await Team.findById(req.body.teamId);
  if (!team) return res.status(404).json({ message: "Team not found" });

  if (await Team.exists({ players: req.user._id })) {
    return res.status(400).json({ message: "You are already in a team" });
  }

  team.players.push(req.user._id);
  await team.save();
  res.json(await withPeople(Team.findById(team._id)));
};

// GET /api/teams
exports.getTeams = async (req, res) => {
  res.json(await withPeople(Team.find().sort({ createdAt: -1 })));
};

// GET /api/teams/:id
exports.getTeam = async (req, res) => {
  const team = await withPeople(Team.findById(req.params.id));
  if (!team) return res.status(404).json({ message: "Team not found" });
  res.json(team);
};
