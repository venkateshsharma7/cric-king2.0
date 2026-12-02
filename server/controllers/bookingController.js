const Booking = require("../models/Booking");
const Ground = require("../models/Ground");

// Normalise a date to midnight UTC so "same day" comparisons are exact.
const dayOf = (value) => {
  const d = new Date(value);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
};

// POST /api/bookings/create
exports.createBooking = async (req, res) => {
  const { groundId, date, startTime, endTime } = req.body;

  if (startTime >= endTime) {
    return res.status(400).json({ message: "End time must be after start time" });
  }
  if (!(await Ground.exists({ _id: groundId }))) {
    return res.status(404).json({ message: "Ground not found" });
  }

  const day = dayOf(date);

  // Two slots clash when each starts before the other ends ("HH:MM" strings compare correctly).
  const clash = await Booking.exists({
    ground: groundId,
    date: day,
    startTime: { $lt: endTime },
    endTime: { $gt: startTime },
  });
  if (clash) return res.status(409).json({ message: "That slot overlaps an existing booking" });

  const booking = await Booking.create({ ground: groundId, user: req.user._id, date: day, startTime, endTime });
  res.status(201).json(booking);
};

// GET /api/bookings/:groundId — upcoming slots only, without who booked them.
exports.getBookings = async (req, res) => {
  const bookings = await Booking.find({ ground: req.params.groundId, date: { $gte: dayOf(Date.now()) } })
    .select("date startTime endTime")
    .sort({ date: 1, startTime: 1 });
  res.json(bookings);
};
