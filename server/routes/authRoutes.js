const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validate");
const { registerUser, loginUser, me } = require("../controllers/authController");

router.post("/register", validate("register"), registerUser);
router.post("/login", validate("login"), loginUser);
router.get("/me", protect, me);

module.exports = router;
