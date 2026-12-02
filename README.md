# CricKing 2.0

A full-stack platform for local cricket: create teams, book grounds, schedule matches and score them **ball by ball in real time**.

Spectators on the live-score page see every run and wicket the moment the scorer records it, without refreshing.

## Features

- **Accounts**: JWT authentication with bcrypt-hashed passwords
- **Teams**: create a team or join one
- **Grounds and bookings**: list grounds and book slots
- **Matches**: create, start and browse public matches
- **Live scoring**: Socket.IO rooms per match push score, batsman and bowler updates to every viewer
- **Scorecards**: full batting and bowling figures, plus ball-by-ball history

## Architecture

```
React (Vite + Tailwind)  ──REST (Axios)──▶  Express API  ──▶  MongoDB (Mongoose)
        ▲                                        │
        └──────────── Socket.IO ◀────────────────┘
              joinMatch / updateScore / scoreUpdated
```

When a client opens a match, it emits `joinMatch` and joins that match's room. The scorer emits `updateScore`; the server saves the score, batsman and bowler documents, then broadcasts `scoreUpdated` to the room.

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React, React Router, Tailwind CSS, Axios, socket.io-client |
| Backend | Node.js, Express 5, Socket.IO, Joi validation, Helmet, rate limiting |
| Database | MongoDB with Mongoose |
| Hosting | Render |

## Project structure

```
client/cricking-client/   React app (pages: Dashboard, Teams, Grounds, Matches, LiveScore, Scorecard)
server/
  controllers/            Request handlers
  models/                 User, Team, Ground, Booking, Match, Score, Batsman, Bowler
  routes/                 auth, teams, grounds, bookings, matches, scorecard
  sockets/                Live-score events
  middleware/             JWT auth guard
```

## Run locally

**Server**

```bash
cd server
npm install
# create .env with MONGO_URI, JWT_SECRET and PORT
npm start
```

**Client**

```bash
cd client/cricking-client
npm install
npm run dev
```

The client's API base URL is set in `src/api/api.js`. Point it at `http://localhost:5000/api` for local development.

## API overview

| Method | Route | Auth |
|---|---|---|
| POST | `/api/auth/register` · `/api/auth/login` | – |
| GET / POST | `/api/teams` · `/api/teams/create` · `/api/teams/join` | create/join |
| GET / POST | `/api/grounds` · `/api/grounds/create` | create |
| GET / POST | `/api/bookings/:groundId` · `/api/bookings/create` | create |
| GET / POST / PATCH | `/api/matches/public` · `/api/matches/create` · `/api/matches/start/:id` | create |
| GET | `/api/scorecard/:matchId` | – |

## Roadmap

- Restrict `updateScore` to the match's assigned scorer
- Payments for ground bookings
- Automated tests and CI
