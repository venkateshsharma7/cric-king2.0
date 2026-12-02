const mongoose = require("mongoose");

const scoreSchema = new mongoose.Schema({

  match: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Match",
    required: true
  },

  runs: {
    type: Number,
    default: 0
  },

  wickets: {
    type: Number,
    default: 0
  },

  overs: {
    type: Number,
    default: 0
  },

  balls: {
    type: Number,
    default: 0
  },

  extras: {
    type: Number,
    default: 0
  },

  target: {
    type: Number,
    default: null
  },

  // Who is at the crease right now, so spectators see the same view as the scorer.
  striker: { type: String, default: "" },
  nonStriker: { type: String, default: "" },
  bowler: { type: String, default: "" },

  battingTeam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Team"
  },

  bowlingTeam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Team"
  },

  history: [
    {
      type: String
    }
  ]

},
{ timestamps: true });

module.exports = mongoose.model("Score", scoreSchema);