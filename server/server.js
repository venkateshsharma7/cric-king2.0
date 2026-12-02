const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");

dotenv.config();

const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const authRoutes = require("./routes/authRoutes");
const teamRoutes = require("./routes/teamRoutes");
const matchRoutes = require("./routes/matchRoutes");
const groundRoutes = require("./routes/groundRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const scorecardRoutes = require("./routes/scorecardRoutes");

// Browsers may only call the API from these sites (comma-separated in CLIENT_ORIGINS).
const allowedOrigins = (process.env.CLIENT_ORIGINS || "https://cric-king2.netlify.app,http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    // Requests without an Origin header (curl, health checks) are not browser cross-site calls.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(null, false);
  },
};

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: allowedOrigins } });
app.set("io", io);

// Render sits behind a proxy; trust it so rate limiting sees the real client IP.
app.set("trust proxy", 1);

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: "20kb" }));

// Rate limits: a general cap, and a tighter one on sign-in to slow password guessing.
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 600, standardHeaders: "draft-7", legacyHeaders: false }));
app.use("/api/auth", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many attempts, try again in a few minutes" },
}));

app.get("/", (req, res) => res.send("CricKing API Running"));
app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/grounds", groundRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/scorecard", scorecardRoutes);

app.use(notFound);
app.use(errorHandler);

require("./sockets/scoreSocket")(io);

const PORT = process.env.PORT || 5000;

// Only accept traffic once the database is reachable.
connectDB().then(() => {
  server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
