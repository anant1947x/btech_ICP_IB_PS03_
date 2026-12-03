# API and socket events

Base URL: `/api/v1`. Send `Authorization: Bearer <token>` for authenticated endpoints. Success responses are `{ success: true, data }`; errors are `{ success: false, error: { code, message, details? } }`. Admin lists, active texts, weak keys, profile history, and leaderboards support `page` and `limit`; admin lists also support `search` and `sort` (`createdAt` or `-createdAt`). Profile aggregates exclude flagged and unfinished results. Leaderboard eligibility requires ten unflagged completed races across all modes, and results are then filtered by mode and period.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/stats/live` | Public | Connected racers in rooms and room count |
| POST | `/auth/register` | Public | Register with username, email, password |
| POST | `/auth/login` | Public | Sign in |
| POST | `/auth/guest` | Public | Short-lived guest token |
| POST | `/auth/logout` | Auth | Revoke the current token and close its active sockets |
| POST | `/rooms` | Racer | Create a private room; code and settings survive server restarts |
| GET | `/rooms/:code` | Authenticated | Room state |
| GET | `/races/:id` | Public | Stored race result |
| GET | `/races/:id/replay/:userId` | Owner/admin | Stored keystrokes; returns 404 if unavailable or expired |
| GET | `/users/:username/stats` | Public | Profile and recent races |
| GET | `/leaderboard?period=daily&mode=QUOTE` | Public | Rankings (`daily`, `weekly`, `all`) |
| POST | `/texts` | Racer | Submit text for moderation |
| GET | `/texts/active?mode=QUOTE` | Racer | List texts for practice |
| GET | `/texts/:id/ghost?source=personal` | Racer | Saved personal or top-run keystrokes |
| GET | `/users/me/weak-keys` | Racer | Per-key error statistics |
| GET/PATCH | `/admin/users[/:id]` | Admin | List users or change ban status |
| GET/PATCH | `/admin/texts[/:id]` | Admin | List or change text status; list accepts `status` |
| GET/PATCH | `/admin/flags[/:id]` | Admin | List or review flags; list accepts `status` |
| GET | `/admin/metrics` | Admin | Live room summaries and socket counts |

Socket.IO handshake: `{ auth: { token } }`. Client events support acknowledgement callbacks except `time:ping` and `race:signal`.

| Direction | Event | Data |
| --- | --- | --- |
| Client → server | `time:ping` | `{t0}`; server replies with `time:pong {t0, serverNow}` |
| Client → server | `room:quick`, `room:join` | `{mode}` or `{code}` |
| Client → server | `room:start`, `room:kick`, `room:mode` | Host starts, kicks `{id}`, or selects `{mode}` |
| Server → client | `room:state` | Room status, racers, host, `startAt` |
| Server → client | `race:start` | `{raceId, text, startAt}`; reconnects also include the current racer’s server-received `resume` state (typed text, next sequence and done status) |
| Client → server | `race:keys` | `{raceId, seq, keys:[{k,t}]}` |
| Client → server | `race:signal` | `{type:'paste'|'blur'|'focus'}` |
| Server → client | `race:progress` | Changed `{userId,pos,wpm,done}` racers |
| Server → client | `race:result` | Race ID and result participants with server-derived WPM trend |
| Server → client | `room:error` | `{message}` |

New registered-racer replays expire after 30 days through a MongoDB TTL index unless pinned as a personal best. Existing embedded replays remain readable and are not automatically migrated. Live races do not survive a server restart.
