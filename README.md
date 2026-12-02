# CricKing 2.0

A full-stack platform for local cricket: create teams, book grounds, schedule matches and score them **ball by ball in real time**.

The scorer taps once per delivery; everyone on the match page sees the run, wicket or extra instantly, without refreshing.

**Live:** [cric-king2.netlify.app](https://cric-king2.netlify.app) · API on Render (free tier, so the first request after a while can take ~30 s to wake up)

## Features

- **Accounts**: JWT authentication, bcrypt-hashed passwords, sign-up signs you straight in
- **Teams**: create a team (you become captain) or join one; one team per player
- **Grounds and bookings**: browse turfs, see upcoming slots, book an hourly slot; overlapping bookings are rejected
- **Matches**: create fixtures, start and end them, filter by live / scheduled / completed
- **Live scoring**: Socket.IO room per match; runs, wickets, wides, no-balls, strike rotation, overs and target chase
- **Scorecards**: batting (R, B, 4s, 6s, SR) and bowling (O, R, W, Econ) figures

## Architecture

```
React (Vite + Tailwind)  ──REST (Axios)──▶  Express API  ──▶  MongoDB (Mongoose)
        ▲                                        │
        └──────────── Socket.IO ◀────────────────┘
          joinMatch / recordBall / setTarget  →  scoreUpdated
```

### How live scoring works

1. Every viewer opens a socket and emits `joinMatch`; the server adds them to that match's room and sends the current score.
2. The scorer emits `recordBall` with **only what happened** (`"4"`, `"W"`, `"WD"`…) and the current batters and bowler.
3. The server checks the scorer's JWT (sent in the socket handshake) and that they created the match or captain one of the teams.
4. `utils/scoring.js`, a pure function, works out the new total, overs, strike rotation, extras and the batter's and bowler's figures. The client never sends totals, so a viewer can't fake a score and every screen agrees.
5. Balls for the same match are processed one at a time (a per-match promise queue), so two fast taps can't overwrite each other.
6. The server saves everything and broadcasts `scoreUpdated` to the room.

## Security and reliability

- Helmet security headers; CORS restricted to the deployed client (`CLIENT_ORIGINS`)
- Rate limiting on the whole API, and a tighter limit on sign-in and sign-up
- Joi validation on every write endpoint (unknown fields stripped)
- Starting, ending and scoring a match require the match creator or a team captain
- Public endpoints expose player names only, never emails
- Central error handler (bad ids return 400, not a crash); socket handlers reply with an error instead of throwing
- The server only starts listening once MongoDB is connected

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, React Router 7, Tailwind CSS, Axios, socket.io-client |
| Backend | Node.js, Express 5, Socket.IO, Joi, Helmet, express-rate-limit |
| Database | MongoDB with Mongoose |
| Testing | `node:test` unit tests for the scoring rules |
| Hosting | Netlify (client), Render (API), MongoDB Atlas |

## Project structure

```
client/cricking-client/src/
  pages/        Home, Login, Register, Dashboard, Teams, Matches, Grounds, LiveScore, Scorecard
  components/   Navbar, MatchCard, AuthForm, Toast, shared UI
  lib/          api client, auth context, cricket maths, useApi hook
server/
  controllers/  Request handlers
  models/       User, Team, Ground, Booking, Match, Score, Batsman, Bowler
  routes/       auth, teams, grounds, bookings, matches, scorecard
  sockets/      Live-score events
  middleware/   JWT auth, validation, error handling
  utils/        scoring rules, permissions
  tests/        scoring unit tests
```

## Run locally

**Server** (`server/.env`: `MONGO_URI`, `JWT_SECRET`, optional `PORT` and `CLIENT_ORIGINS`)

```bash
cd server
npm install
npm test     # scoring rules
npm start
```

**Client** (optional `client/cricking-client/.env.local`: `VITE_SERVER_URL=http://localhost:5000`)

```bash
cd client/cricking-client
npm install
npm run dev
```

## API overview

| Method | Route | Auth |
|---|---|---|
| POST | `/api/auth/register` · `/api/auth/login` | – |
| GET | `/api/auth/me` | ✓ |
| GET | `/api/teams` · `/api/teams/:id` | – |
| POST | `/api/teams/create` · `/api/teams/join` | ✓ |
| GET | `/api/grounds` · `/api/bookings/:groundId` | – |
| POST | `/api/grounds/create` · `/api/bookings/create` | ✓ |
| GET | `/api/matches/public` · `/api/matches/:id` | – |
| POST | `/api/matches/create` | ✓ |
| PATCH | `/api/matches/start/:id` · `/api/matches/end/:id` | creator or captain |
| GET | `/api/scorecard/:matchId` | – |

## Roadmap

- Two-innings matches and an undo-last-ball action for scorers
- Payments for ground bookings
- API integration tests and CI
