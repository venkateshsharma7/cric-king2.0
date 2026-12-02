const Team = require("../models/Team");

// Only the person who created the match, or a captain of either side, may score it.
async function canScore(match, user) {
  if (!match || !user) return false;
  const userId = String(user._id);
  if (match.createdBy && String(match.createdBy) === userId) return true;

  const teamIds = [match.teamA?._id ?? match.teamA, match.teamB?._id ?? match.teamB];
  const captained = await Team.exists({ _id: { $in: teamIds }, captain: user._id });
  return Boolean(captained);
}

module.exports = { canScore };
