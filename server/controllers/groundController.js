const Ground = require("../models/Ground");

// POST /api/grounds/create
exports.createGround = async (req, res) => {
  const ground = await Ground.create({ ...req.body, owner: req.user._id });
  res.status(201).json(ground);
};

// GET /api/grounds
exports.getGrounds = async (req, res) => {
  res.json(await Ground.find().select("-owner").sort({ createdAt: -1 }));
};
