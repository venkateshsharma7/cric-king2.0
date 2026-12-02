const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validate");
const { createBooking, getBookings } = require("../controllers/bookingController");

router.post("/create", protect, validate("createBooking"), createBooking);
router.get("/:groundId", getBookings);

module.exports = router;
