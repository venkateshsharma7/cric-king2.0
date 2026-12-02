const Batsman = require("../models/Batsman");
const Bowler = require("../models/Bowler");
const Score = require("../models/Score");

// GET /api/scorecard/:matchId
exports.getScorecard = async (req, res) => {
  const match = req.params.matchId;
  const [score, batsmen, bowlers] = await Promise.all([
    Score.findOne({ match }).lean(),
    Batsman.find({ match }).lean(),
    Bowler.find({ match }).lean(),
  ]);
  res.json({ score, batsmen, bowlers });
};
