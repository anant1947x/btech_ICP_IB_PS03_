# TypeRace — PS 03

A multiplayer typing arena using React, Express, Socket.IO and MongoDB. The server replays keystrokes and derives race progress and scores; clients never submit WPM.

## Review responsibilities

The following assignments identify who is responsible for reviewing and explaining each area. The linked commits retain their original Git authorship; this table does not claim that the reviewer authored them.

| GitHub account | Assigned commits | Review responsibility |
| --- | --- | --- |
| anant1947x | [e54ce9e](https://github.com/anant1947x/btech_ICP_IB_PS03_/commit/e54ce9e001e26675d0f30b7da6287aa91411abb3), [51fca44](https://github.com/anant1947x/btech_ICP_IB_PS03_/commit/51fca444f51a01210fe29d42ea17744da134d311) | Project setup, configuration and documentation |
| vikashsisodia-debugger | [e0dd59a](https://github.com/anant1947x/btech_ICP_IB_PS03_/commit/e0dd59a9258c5f9458c74433965b9d2f82a5428e), [eb65d4a](https://github.com/anant1947x/btech_ICP_IB_PS03_/commit/eb65d4a1ab43c8e11207e129da5cc1d8712799cd) | Backend, rooms, persistence, API collection and load-test scripts |
| gargisaraswat-1324 | [abf1e6b](https://github.com/anant1947x/btech_ICP_IB_PS03_/commit/abf1e6b3b6499a797f23872503e78c38d552f510), [96d6cc3](https://github.com/anant1947x/btech_ICP_IB_PS03_/commit/96d6cc38e6b0082c1624f7a5be18e61969c32b26) | Scoring, anti-cheat, ghosts, moderation and analytics |
| anshika-varsh | [b6d4b7d](https://github.com/anant1947x/btech_ICP_IB_PS03_/commit/b6d4b7d5cf0de1bd4d9e4f0b2ee204c2c90859de) | Race lobby, typing interface and styling |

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
- Local practice with WPM, accuracy and time, saved-run ghosts, a weak-key view, responsive layout, and admin text, flag and user controls.
- Server-derived speed charts on race results, live lobby counts, leaderboard search, profile-link sharing and moderation status filters.
- Three colour themes, adjustable typing text size and optional key sounds; preferences are saved locally in each browser.

## Scoring, reviews and rankings

The server replays validated character and backspace batches. Speed above the configured ceiling, bursts above 300 WPM, reported paste or more than 20 identical character timestamps, and timestamps more than five seconds behind receipt cause hard flags. Low timing variance adds 0.6, a sequence gap 0.5, typing while blurred 0.4, and a first character under 120 ms 0.3; a weighted total of at least 0.8 is flagged. Only received events can be checked: client-reported times and browser signals remain untrusted, and unusually poor connections can trigger timing flags. An admin can inspect the recorded reasons and replay and confirm or dismiss a flag.

Profile aggregates use all completed, unflagged races; recent pages include flagged and unfinished results. Admin review rebuilds the affected racer's personal-best and weak-key views from eligible recorded races. New races retain their text snapshot so later edits do not change historical key statistics. For older race records without a snapshot, the current text is used when rebuilding statistics.

Leaderboard eligibility requires at least ten completed, unflagged races across all modes and dates. Rankings then use the best eligible result in the selected mode and rolling period. Guests, flagged and unfinished results, and banned accounts are excluded; the signed-in user's rank is pinned when eligible.

## Load-test smoke check

After seeding, run `API=http://localhost:5000 node loadtest/race.mjs`. On December 3, 2026, a local run connected 50 racers in seven rooms, recorded ten progress updates per racer (500 samples), and measured p95 198 ms with zero reported errors. This local run did not meet the 150 ms target. It was brief and needs a longer test with representative networks and performance tuning.

## Known limitations

This remains a work in progress, not a production deployment. A public solo race uses a verified saved run for the selected text when one exists; no ghost is available until a verified race with stored keystrokes exists. Race replays are stored in race documents without the specified TTL. Tournaments, cross-device settings sync, and comprehensive accessibility work remain incomplete. Host transfer, reconnection, client clock drift and ordering under adverse networks need additional multi-client tests. In-memory rooms require a single server instance. A five-second server-receipt-time check flags implausibly delayed timestamps, but client timestamps and focus/paste signals can be manipulated. Results are not a guarantee against cheating, and further security review and monitoring are needed before trusting competitive results. Practice ghost progress is displayed as a percentage. Synthetic demo races are examples, not real performances. No deployment, demo video, screenshot of a sustained load test, or production acceptance test is included. Daily and weekly leaderboards use rolling 24-hour and 7-day windows.

The project includes [a Postman collection](docs/TypeRace.postman_collection.json), [socket and API notes](docs/API.md), and a bot demonstration script (`server/scripts/bot.js`). The seed and race results should be reviewed before use in any assessment.
