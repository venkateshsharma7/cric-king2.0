const test = require("node:test");
const assert = require("node:assert/strict");
const { applyBall, oversText } = require("../utils/scoring");

const start = () => ({
  runs: 0, wickets: 0, legalBalls: 0, extras: 0,
  striker: "Rohit", nonStriker: "Virat", bowler: "Starc",
});

test("a boundary adds runs to the batter and the bowler", () => {
  const { state, batter, bowler } = applyBall(start(), "4");
  assert.equal(state.runs, 4);
  assert.equal(state.legalBalls, 1);
  assert.deepEqual(batter, { name: "Rohit", runs: 4, balls: 1, fours: 1, sixes: 0, out: false });
  assert.equal(bowler.runs, 4);
  assert.equal(state.striker, "Rohit");
});

test("odd runs swap the strike", () => {
  const { state } = applyBall(start(), "1");
  assert.equal(state.striker, "Virat");
  assert.equal(state.nonStriker, "Rohit");
});

test("a wide is an extra, is not faced and is re-bowled", () => {
  const { state, batter, bowler } = applyBall(start(), "WD");
  assert.equal(state.runs, 1);
  assert.equal(state.extras, 1);
  assert.equal(state.legalBalls, 0);
  assert.equal(batter, null);
  assert.deepEqual(bowler, { name: "Starc", runs: 1, balls: 0, wickets: 0 });
});

test("a no-ball is faced by the batter but is not a legal delivery", () => {
  const { state, batter } = applyBall(start(), "NB");
  assert.equal(state.legalBalls, 0);
  assert.equal(batter.balls, 1);
  assert.equal(batter.runs, 0);
});

test("a wicket credits the bowler and clears the striker", () => {
  const { state, batter, bowler } = applyBall(start(), "W");
  assert.equal(state.wickets, 1);
  assert.equal(state.striker, "");
  assert.equal(batter.out, true);
  assert.equal(bowler.wickets, 1);
});

test("the sixth legal ball ends the over: ends change and the bowler is cleared", () => {
  let s = start();
  for (let i = 0; i < 5; i++) s = applyBall(s, "0").state;
  const { state, overComplete } = applyBall(s, "0");
  assert.equal(overComplete, true);
  assert.equal(oversText(state.legalBalls), "1.0");
  assert.equal(state.striker, "Virat");
  assert.equal(state.bowler, "");
});

test("a single off the last ball keeps the same batter on strike for the next over", () => {
  let s = start();
  for (let i = 0; i < 5; i++) s = applyBall(s, "0").state;
  const { state } = applyBall(s, "1");
  assert.equal(state.striker, "Rohit");
});

test("unknown ball types are rejected", () => {
  assert.throws(() => applyBall(start(), "7"), /Unknown ball type/);
});
