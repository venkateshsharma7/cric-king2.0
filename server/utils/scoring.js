// Pure scoring rules. The server is the single source of truth: clients send
// only what happened on a ball ("4", "W", "WD"...) and this module works out
// the new score, who faced it and what the bowler conceded.

const BALLS = ["0", "1", "2", "3", "4", "6", "W", "WD", "NB"];

function isValidBall(ball) {
  return BALLS.includes(ball);
}

// Wides and no-balls are not legal deliveries: they add one run and the ball is re-bowled.
function isLegal(ball) {
  return ball !== "WD" && ball !== "NB";
}

function oversText(legalBalls) {
  return `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;
}

/**
 * Apply one delivery.
 * @param {object} state  { runs, wickets, legalBalls, extras, striker, nonStriker, bowler }
 * @param {string} ball   one of BALLS
 * @returns {{ state: object, batter: object|null, bowler: object, overComplete: boolean }}
 *   batter/bowler are the stat increments for the players involved.
 */
function applyBall(state, ball) {
  if (!isValidBall(ball)) throw new Error(`Unknown ball type: ${ball}`);

  const next = { ...state };
  const batRuns = /^\d$/.test(ball) ? Number(ball) : 0;
  const extra = isLegal(ball) ? 0 : 1;

  next.runs += batRuns + extra;
  next.extras += extra;

  // A wide is not faced by the batter; everything else (including a no-ball) is.
  const batter = ball === "WD"
    ? null
    : {
        name: state.striker,
        runs: batRuns,
        balls: 1,
        fours: ball === "4" ? 1 : 0,
        sixes: ball === "6" ? 1 : 0,
        out: ball === "W",
      };

  const bowler = {
    name: state.bowler,
    runs: batRuns + extra,
    balls: isLegal(ball) ? 1 : 0,
    wickets: ball === "W" ? 1 : 0,
  };

  if (ball === "W") {
    next.wickets += 1;
    next.striker = ""; // the scorer names the incoming batter
  }

  // Odd runs: the batters cross.
  if (batRuns % 2 === 1) {
    [next.striker, next.nonStriker] = [next.nonStriker, next.striker];
  }

  let overComplete = false;
  if (isLegal(ball)) {
    next.legalBalls += 1;
    if (next.legalBalls % 6 === 0) {
      overComplete = true;
      // Ends change at the end of an over, and a new bowler comes on.
      [next.striker, next.nonStriker] = [next.nonStriker, next.striker];
      next.bowler = "";
    }
  }

  return { state: next, batter, bowler, overComplete };
}

module.exports = { BALLS, isValidBall, isLegal, oversText, applyBall };
