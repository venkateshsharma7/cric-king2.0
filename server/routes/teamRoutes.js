const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validate");
const { createTeam, joinTeam, getTeam, getTeams } = require("../controllers/teamController");

router.post("/create", protect, validate("createTeam"), createTeam);
router.post("/join", protect, validate("joinTeam"), joinTeam);
router.get("/", getTeams);
router.get("/:id", getTeam);

module.exports = router;
