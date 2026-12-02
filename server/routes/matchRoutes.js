const express = require("express");
const router = express.Router();

const { protect, optionalAuth } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validate");
const {
  createMatch,
  getMatch,
  getPublicMatches,
  startMatch,
  endMatch,
} = require("../controllers/matchController");

router.post("/create", protect, validate("createMatch"), createMatch);
router.get("/public", getPublicMatches);
router.patch("/start/:id", protect, startMatch);
router.patch("/end/:id", protect, endMatch);
router.get("/:id", optionalAuth, getMatch);

module.exports = router;
