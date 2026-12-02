// Express 5 forwards rejected promises from async handlers here,
// so controllers only need try/catch when they want a specific response.

function notFound(req, res) {
  res.status(404).json({ message: `Not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid id" });
  if (err.name === "ValidationError") return res.status(400).json({ message: err.message });
  if (err.code === 11000) return res.status(409).json({ message: "That already exists" });
  if (err.type === "entity.parse.failed") return res.status(400).json({ message: "Malformed JSON" });

  console.error(err);
  res.status(500).json({ message: "Something went wrong" });
}

module.exports = { notFound, errorHandler };
