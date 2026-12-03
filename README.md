# TypeRace — PS 03

A multiplayer typing arena using React, Express, Socket.IO and MongoDB. The server replays keystrokes and derives race progress and scores; clients never submit WPM.

## Review responsibilities

The following assignments identify who is responsible for reviewing and explaining each area. The linked commits retain their original Git authorship; this table does not claim that the reviewer authored them.

| GitHub account | Assigned commits | Review responsibility |
| --- | --- | --- |
| anant1947x | [e54ce9e](https://github.com/anant1947x/btech_ICP_IB_PS03_/commit/e54ce9e001e26675d0f30b7da6287aa91411abb3), [ccd4a54](https://github.com/anant1947x/btech_ICP_IB_PS03_/commit/ccd4a5427fe25ae71a1b9d876bc5e8049b04beb2) | Project setup, configuration and documentation |
| vikashsisodia-debugger | [d2f1f22](https://github.com/anant1947x/btech_ICP_IB_PS03_/commit/d2f1f22742a00f28d033ec8294fc4a7222ce1810), [ca3cc75](https://github.com/anant1947x/btech_ICP_IB_PS03_/commit/ca3cc757e6a3998cc318a6930c09243134c6d634) | Backend, rooms, persistence, API collection and load-test scripts |
| gargisaraswat-1324 | [dfae572](https://github.com/anant1947x/btech_ICP_IB_PS03_/commit/dfae572836908f6d95e0603aa58f849e38057677), [dbf3a29](https://github.com/anant1947x/btech_ICP_IB_PS03_/commit/dbf3a2918d7192eac4ec7ffc021fcb5e5e0163c6) | Scoring, anti-cheat, ghosts, moderation and analytics |
| anshika-varsh | [194d968](https://github.com/anant1947x/btech_ICP_IB_PS03_/commit/194d968b581b8aa81825b4b3d9605cd78c11c7d1) | Race lobby, typing interface and styling |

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

Run `npm test` for scoring and anti-cheat tests and `npm run build` for a production client build. Against a seeded **test** instance, `API=http://localhost:5000 node loadtest/reconnect.mjs` checks reconnect state, host handoff and the 15-second expiry without completing a race. The server requires MongoDB at startup. Set environment variables on the hosting provider rather than committing `.env` files.

## How it works

The browser sends batches of character and Backspace events every 200 ms. The socket server authenticates the connection, manages rooms in memory, replays input against the race text, publishes changed positions, calculates the result and persists it at the end. The client synchronizes its clock with five ping measurements and uses the median offset for the countdown. Results that trigger a hard anti-cheat signal or a weighted score of at least 0.8 are marked and excluded from rankings. The results visible during a race come from the server.

`client/src` contains the React interface; `server/src/realtime` manages live rooms; `server/src/services` holds replay and detection logic; `server/src/models` defines persistent records; `server/scripts/seed.js` supplies demo data. See [WORKFLOW.md](WORKFLOW.md) for the planned feature sequence and [docs/API.md](docs/API.md) for the REST and socket contracts.

## Implemented features

- Registration, login, guest tokens, role checks, and socket authentication.
- Public matchmaking, private invite codes, configurable room capacity, host mode/start/kick controls, reconnect grace period, countdown, and live progress. Reloading during the grace period restores the last server-received input and sequence number.
- Server-side replay, net/gross WPM and accuracy, sequence buffering, rate and input limits, and anti-cheat flags.
- Text submission with preview and client/server validation, moderation, profiles, daily/weekly/all-time mode leaderboard, and demo data.
- Local practice with WPM, accuracy and time, saved-run ghosts, a weak-key view, responsive layout, and admin text, flag and user controls, plus a live-room overview.
- Server-derived speed charts on race results, live lobby counts, leaderboard search, profile-link sharing and moderation status filters.
- Three colour themes, adjustable typing text size and optional key sounds; preferences are saved locally in each browser.

## Scoring, reviews and rankings

The server replays validated character and backspace batches. Speed above the configured ceiling, bursts above 300 WPM, reported paste or more than 20 identical character timestamps, and timestamps more than five seconds behind receipt cause hard flags. Low timing variance adds 0.6, a sequence gap 0.5, typing while blurred 0.4, and a first character under 120 ms 0.3; a weighted total of at least 0.8 is flagged. Only received events can be checked: client-reported times and browser signals remain untrusted, and unusually poor connections can trigger timing flags. An admin can inspect the recorded reasons and replay and confirm or dismiss a flag.

Profile aggregates use all completed, unflagged races; recent pages include flagged and unfinished results. Admin review rebuilds the affected racer's personal-best and weak-key views from eligible recorded races. New races retain their text snapshot so later edits do not change historical key statistics. For older race records without a snapshot, the current text is used when rebuilding statistics.

Leaderboard eligibility requires at least ten completed, unflagged races across all modes and dates. Rankings then use the best eligible result in the selected mode and rolling period. Guests, flagged and unfinished results, and banned accounts are excluded; the signed-in user's rank is pinned when eligible.

## Load-test smoke check

After seeding, run `API=http://localhost:5000 node loadtest/race.mjs`. On December 3, 2026, a local run connected 50 racers in seven rooms, recorded ten progress updates per racer (500 samples), and measured p95 198 ms with zero reported errors. This local run did not meet the 150 ms target. It was brief and needs a longer test with representative networks and performance tuning.

## Problem statement status

- **P0 — core race:** authentication, public and private rooms, countdown, server-scored keystrokes, anti-cheat, text moderation, profiles and leaderboards are implemented. Reconnection and host transfer have local integration coverage; broader network and concurrent-race testing is still needed. A new installation cannot race a recorded ghost before a verified run exists for the selected text.
- **P1 — extra practice and review:** practice results, saved-run ghosts, weak-key statistics, flag review/replay and a load-test script are available. The recorded local load run did not meet the specified p95 target.
- **P2 — bonus:** themes, adjustable font size and key sounds are available; tournaments are not implemented.
- **Submission:** README, demo credentials, example environment files, Postman collection and socket docs are present. A live deployment, demo video and passing sustained load-test evidence remain to be supplied.

## Known limitations

This remains a work in progress, not a production deployment. A public solo race uses a verified saved run for the selected text when one exists; no ghost is available until a verified race with stored keystrokes exists. Race replays are stored in race documents without the specified TTL. Tournaments, cross-device settings sync, and comprehensive accessibility work remain incomplete. Private rooms are kept in memory and do not survive a server restart. Host transfer and reconnect expiry were checked locally; reconnect under packet loss, client clock drift and ordering under adverse networks still need broader multi-client tests. On reload, keys not yet received by the server are not restored. In-memory rooms require a single server instance. A five-second server-receipt-time check flags implausibly delayed timestamps, but client timestamps and focus/paste signals can be manipulated. Results are not a guarantee against cheating, and further security review and monitoring are needed before trusting competitive results. Practice ghost progress is displayed as a percentage. Synthetic demo races are examples, not real performances. No deployment, demo video, screenshot of a sustained load test, or production acceptance test is included. Daily and weekly leaderboards use rolling 24-hour and 7-day windows.

The project includes [a Postman collection](docs/TypeRace.postman_collection.json), [socket and API notes](docs/API.md), and a bot demonstration script (`server/scripts/bot.js`). The seed and race results should be reviewed before use in any assessment.
