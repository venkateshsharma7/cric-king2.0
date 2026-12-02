const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validate");
const { createGround, getGrounds } = require("../controllers/groundController");

router.post("/create", protect, validate("createGround"), createGround);
router.get("/", getGrounds);

module.exports = router;
