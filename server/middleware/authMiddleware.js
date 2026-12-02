const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Resolves a JWT to a user (without the password hash), or null.
async function userFromToken(token) {
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return await User.findById(decoded.id).select("-password");
  } catch {
    return null;
  }
}

function bearer(req) {
  const header = req.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7) : null;
}

// Requires a valid token for an account that still exists.
const protect = async (req, res, next) => {
  const token = bearer(req);
  if (!token) return res.status(401).json({ message: "Please sign in" });

  const user = await userFromToken(token);
  if (!user) return res.status(401).json({ message: "Session expired, please sign in again" });

  req.user = user;
  next();
};

// Attaches req.user when a valid token is present, but never blocks.
const optionalAuth = async (req, res, next) => {
  req.user = await userFromToken(bearer(req));
  next();
};

module.exports = protect;
module.exports.protect = protect;
module.exports.optionalAuth = optionalAuth;
module.exports.userFromToken = userFromToken;
