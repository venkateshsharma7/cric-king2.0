const mongoose = require("mongoose");
const Match = require("../models/Match");
const Score = require("../models/Score");
const Batsman = require("../models/Batsman");
const Bowler = require("../models/Bowler");
const { userFromToken } = require("../middleware/authMiddleware");
const { canScore } = require("../utils/permissions");
const { applyBall, isValidBall } = require("../utils/scoring");

const isId = (id) => typeof id === "string" && mongoose.isValidObjectId(id);
const cleanName = (name) => (typeof name === "string" ? name.trim().slice(0, 40) : "");

// What every viewer receives. History is capped so payloads stay small.
function publicScore(score) {
  if (!score) return null;
  return {
    runs: score.runs,
    wickets: score.wickets,
    overs: score.overs,
    balls: score.balls,
    extras: score.extras || 0,
    target: score.target ?? null,
    striker: score.striker || "",
    nonStriker: score.nonStriker || "",
    bowler: score.bowler || "",
    history: (score.history || []).slice(-36),
  };
}

// Balls for one match are processed one at a time, so two quick taps (or two
// scorers) can never read the same score and overwrite each other.
const queues = new Map();
function serial(matchId, task) {
  const run = (queues.get(matchId) || Promise.resolve()).then(task, task);
  const tail = run.catch(() => {});
  queues.set(matchId, tail);
  tail.then(() => { if (queues.get(matchId) === tail) queues.delete(matchId); });
  return run;
}

async function authorise(socket, matchId) {
  const user = socket.data.user;
  if (!user) throw new Error("Sign in to score this match");
  if (!isId(matchId)) throw new Error("Invalid match");

  const match = await Match.findById(matchId);
  if (!match) throw new Error("Match not found");
  if (!(await canScore(match, user))) throw new Error("Only the match creator or a team captain can score");
  return match;
}

async function recordBall(io, socket, payload) {
  const { matchId, ball } = payload || {};
  const match = await authorise(socket, matchId);
  if (match.status !== "live") throw new Error("Start the match before scoring");
  if (!isValidBall(ball)) throw new Error("Unknown ball type");

  const striker = cleanName(payload.striker);
  const nonStriker = cleanName(payload.nonStriker);
  const bowler = cleanName(payload.bowler);
  if (!striker || !nonStriker || !bowler) throw new Error("Enter both batters and the bowler first");
  if (striker === nonStriker) throw new Error("Striker and non-striker must be different players");

  const score = (await Score.findOne({ match: matchId })) || new Score({ match: matchId });

  const { state, batter, bowler: bowled } = applyBall(
    {
      runs: score.runs,
      wickets: score.wickets,
      legalBalls: score.overs * 6 + score.balls,
      extras: score.extras || 0,
      striker,
      nonStriker,
      bowler,
    },
    ball,
  );

  Object.assign(score, {
    runs: state.runs,
    wickets: state.wickets,
    overs: Math.floor(state.legalBalls / 6),
    balls: state.legalBalls % 6,
    extras: state.extras,
    striker: state.striker,
    nonStriker: state.nonStriker,
    bowler: state.bowler,
  });
  score.history.push(ball);

  const upsert = { upsert: true, setDefaultsOnInsert: true };
  await Promise.all([
    score.save(),
    batter &&
      Batsman.updateOne(
        { match: matchId, playerName: batter.name },
        {
          $inc: { runs: batter.runs, balls: batter.balls, fours: batter.fours, sixes: batter.sixes },
          ...(batter.out ? { $set: { out: true } } : {}),
        },
        upsert,
      ),
    // Make sure the non-striker appears on the scorecard even before facing a ball.
    Batsman.updateOne({ match: matchId, playerName: nonStriker }, { $setOnInsert: { runs: 0 } }, upsert),
    Bowler.updateOne(
      { match: matchId, playerName: bowled.name },
      { $inc: { runs: bowled.runs, balls: bowled.balls, wickets: bowled.wickets } },
      upsert,
    ),
  ]);

  io.to(matchId).emit("scoreUpdated", publicScore(score));
}

async function setTarget(io, socket, payload) {
  const { matchId } = payload || {};
  await authorise(socket, matchId);

  const target = payload.target === null || payload.target === "" ? null : Number(payload.target);
  if (target !== null && (!Number.isInteger(target) || target < 1 || target > 1000)) {
    throw new Error("Target must be a whole number");
  }

  const score = await Score.findOneAndUpdate(
    { match: matchId },
    { $set: { target } },
    { returnDocument: "after", upsert: true, setDefaultsOnInsert: true },
  );
  io.to(matchId).emit("scoreUpdated", publicScore(score));
}

// Wraps a handler so failures go back to the caller instead of crashing the process.
const safely = (handler) => async (payload, ack) => {
  const reply = typeof ack === "function" ? ack : () => {};
  try {
    await handler(payload);
    reply({ ok: true });
  } catch (err) {
    reply({ ok: false, message: err.message || "Something went wrong" });
  }
};

module.exports = (io) => {
  // Anyone can watch; the token (if any) decides who can score.
  io.use(async (socket, next) => {
    socket.data.user = await userFromToken(socket.handshake.auth?.token);
    next();
  });

  io.on("connection", (socket) => {
    socket.on("joinMatch", safely(async (matchId) => {
      if (!isId(matchId)) throw new Error("Invalid match");
      socket.join(matchId);
      socket.emit("scoreUpdated", publicScore(await Score.findOne({ match: matchId })));
    }));

    socket.on("leaveMatch", (matchId) => {
      if (isId(matchId)) socket.leave(matchId);
    });

    socket.on("recordBall", safely((payload) =>
      serial(payload?.matchId, () => recordBall(io, socket, payload))));

    socket.on("setTarget", safely((payload) =>
      serial(payload?.matchId, () => setTarget(io, socket, payload))));
  });
};

module.exports.publicScore = publicScore;
