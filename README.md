# TypeRace — PS 03

A multiplayer typing arena using React, Express, Socket.IO and MongoDB. The server replays keystrokes and derives race progress and scores; clients never submit WPM.

## Local setup

Requirements: Node.js 20+, npm, and a running MongoDB server. From the repository root:

```sh
npm install
cp server/.env.example server/.env
cp client/.env.example client/.env
# Set MONGO_URI and a long, random JWT_SECRET in server/.env
npm run seed
npm run dev
```

Open http://localhost:5173. The API runs at http://localhost:5000. `CLIENT_URL` must match the frontend origin. The seed is idempotent and adds original demo text, synthetic demo history and demo accounts. It does not clear existing records. Seed credentials are for local demonstrations only; do not use them on a public deployment.

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@demo.com | Admin@123 |
| Racer | racer1@demo.com | Racer@123 |
| Guest | Choose a nickname on the home page | — |

Run `npm test` for scoring and anti-cheat tests and `npm run build` for a production client build. The server requires MongoDB at startup. Set environment variables on the hosting provider rather than committing `.env` files.

## How it works

The browser sends batches of character and Backspace events every 200 ms. The socket server authenticates the connection, manages rooms in memory, replays input against the race text, publishes changed positions, calculates the result and persists it at the end. The client synchronizes its clock with five ping measurements and uses the median offset for the countdown. Results that trigger a hard anti-cheat signal or a weighted score of at least 0.8 are marked and excluded from rankings. The results visible during a race come from the server.

`client/src` contains the React interface; `server/src/realtime` manages live rooms; `server/src/services` holds replay and detection logic; `server/src/models` defines persistent records; `server/scripts/seed.js` supplies demo data. See [WORKFLOW.md](WORKFLOW.md) for the planned feature sequence and [docs/API.md](docs/API.md) for the REST and socket contracts.

## Implemented features

- Registration, login, guest tokens, role checks, and socket authentication.
- Public matchmaking, private invite codes, host start and kick, reconnect grace period, countdown, and live progress.
- Server-side replay, net/gross WPM and accuracy, sequence buffering, rate and input limits, and anti-cheat flags.
- Text submission and moderation, profiles, daily/weekly/all-time mode leaderboard, and demo data.
- Local practice, responsive layout, and basic admin text/flag controls.

## Known limitations

This is a work in progress and has not been demonstrated as production-grade. Public rooms with one racer start without the specified ghost. Personal-best ghosts, a weak-key heatmap, themes, sound, tournaments, a full replay player, user banning UI, server-side personal best tracking, and host mode selection are not implemented. The admin can dismiss or confirm flags, but cannot yet ban users. Race replays are stored inside race documents and are not TTL-managed. Practice uses one built-in text and is not persisted. The mobile typing experience, accessibility, multi-client reconnection and load behavior need further validation. Matchmaking state is process-local and does not work across server instances. The server cannot guarantee a client's reported timing is genuine, and stronger server-receipt-time checks and threat-model review are needed before trusting competitive results. List pagination, pinned personal rank, per-second WPM charts, and full admin CRUD are incomplete. There is no deployment, demo video, Postman collection, or verified 50-racer load-test report yet. Daily and weekly leaderboards currently use rolling 24-hour and 7-day windows. The seeded races are synthetic examples, not real performances.

The seed and race results should be reviewed before use in any assessment. No live deployment or demo video is included.
