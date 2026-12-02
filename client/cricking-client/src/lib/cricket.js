// Display helpers for cricket numbers. All maths here is presentation only;
// the server owns the score.

export const oversFromBalls = (balls = 0) => `${Math.floor(balls / 6)}.${balls % 6}`;

export const strikeRate = (runs = 0, balls = 0) => (balls > 0 ? ((runs / balls) * 100).toFixed(1) : "–");

export const economy = (runs = 0, balls = 0) => (balls > 0 ? (runs / (balls / 6)).toFixed(2) : "–");

export function runRate(score) {
  if (!score) return "0.00";
  const balls = score.overs * 6 + score.balls;
  return balls > 0 ? (score.runs / (balls / 6)).toFixed(2) : "0.00";
}

// Runs needed and required rate for a chase, assuming a 20-over innings.
export function chase(score, totalOvers = 20) {
  if (!score?.target) return null;
  const need = score.target - score.runs;
  const ballsLeft = totalOvers * 6 - (score.overs * 6 + score.balls);
  return {
    need: Math.max(need, 0),
    ballsLeft: Math.max(ballsLeft, 0),
    rrr: ballsLeft > 0 && need > 0 ? ((need / ballsLeft) * 6).toFixed(2) : "–",
    won: need <= 0,
  };
}

// Splits ball history into overs; wides and no-balls stay in the over they were bowled.
export function groupOvers(history = []) {
  const overs = [];
  let current = [];
  let legal = 0;
  for (const ball of history) {
    current.push(ball);
    if (ball !== "WD" && ball !== "NB") legal += 1;
    if (legal === 6) {
      overs.push(current);
      current = [];
      legal = 0;
    }
  }
  return { completed: overs, current };
}

export const BALL_LABEL = { WD: "wd", NB: "nb", W: "W", 0: "•", ".": "•" };

export function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export const initials = (name = "") =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
