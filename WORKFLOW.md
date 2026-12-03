# TypeRace project workflow

## Goal and source of truth

Build the TypeRace multiplayer typing arena described in the examination PDF. The pasted feature brief supplements that statement. P0 requirements come first; P1 and P2 follow only after the core race is reliable. Keep a list of limitations in the README and do not claim untested features are complete.

## Working agreement

- Divide ownership by feature area among the actual contributors. Each contributor reviews and commits their own work using their own GitHub identity. Do not create commits that misrepresent who did the work.
- Make small, meaningful commits after a working step. Use descriptive messages such as `feat(auth): add guest tokens` or `test(scoring): cover corrected mistakes`.
- Use feature branches and pull requests when practical. Integrate frequently and resolve conflicts with the affected feature owner.
- Record the actual significant prompts in `PROMPTS.md`; never invent a prompt history. Keep secrets out of Git, and document every environment variable in an example file.
- Review generated code as a team. Every member should be able to explain the features they own during the viva.

## Feature areas

| Area | Scope | Integration contract |
| --- | --- | --- |
| Foundation and accounts | Project setup, MongoDB models, auth, guest tokens, API security | JWT identity and role are checked on HTTP and socket connections. |
| Rooms and realtime | Matchmaking, private rooms, host controls, clock sync, reconnect and progress | Room manager owns live room state; no client-provided WPM or progress is trusted. |
| Scoring and trust | Key replay, timing, sequence handling, scoring, anti-cheat, replay data | Server derives scores from validated keystrokes and excludes flagged results. |
| Experience and analytics | Typing UI, track, results, profiles, leaderboard, moderation | UI handles loading, empty, error and success states and uses server results. |

Assign actual contributors to these areas before attributing commits. One area can have several genuine contributors; ownership should reflect the work performed, not an artificial commit quota.

## Delivery sequence

1. **Plan and scaffold.** Capture API/socket contracts, dependencies, environment variables, and the lifecycle of a race. Start the client, server, and MongoDB locally. Verify health and configuration errors.
2. **Identity and permissions.** Add registration, login, guest access, JWT verification, password hashing, validation, rate limiting, and role protection. Verify invalid credentials, banned users, guests, and forbidden routes.
3. **Solo typing and scoring.** Build responsive character-level typing with backspace and error-stop. Implement server replay and the documented WPM and accuracy formulas. Unit-test corrected errors, incomplete runs, and the 230-character example.
4. **Rooms and synchronization.** Add public matchmaking and private invite rooms, host controls, five-ping median clock offset, and an authoritative countdown. Check full rooms, host departure, late joins, and two clients with different clocks.
5. **Multiplayer race.** Batch keystrokes at 200 ms, validate and reorder sequences, broadcast changed progress at 10 Hz, persist results, and handle finish, timeout, disconnect and reconnect. Test at least two clients and verify the server never accepts client-calculated scores.
6. **Anti-cheat and moderation.** Implement and test speed, paste, burst, timing variance, sequence, and focus signals. Save flags; restrict leaderboards; add admin review and replay. Demonstrate the 400 WPM bot and check a varied human sample.
7. **Text, profiles and rankings.** Add text submission and admin moderation, seed original texts, profile statistics, and daily/weekly/all-time mode leaderboards. Verify guest and flagged exclusion and the 10-race threshold.
8. **Polish and optional features.** Address mobile layout, keyboard access and UI states; then add ghost replays, practice, heatmap and settings as time permits. Run a 50-racer load test and report measured results rather than assumed performance.
9. **Release.** Run unit tests, production build, API/socket integration checks and a clean setup using `.env.example`. Review README, API/socket documentation, test accounts, known limitations, `PROMPTS.md`, and the default branch. Prepare the demo video and deployment links if available; otherwise document local setup.

## GitHub handoff

1. Confirm the target repository and default branch, and inspect existing remote history before pushing.
2. Ensure every commit corresponds to real work and uses the contributor's verified GitHub email. Git author metadata alone does not authenticate an account or prove a contribution.
3. Authenticate an account with permission to push. Push only after tests and review; do not overwrite remote history or force-push without explicit authorization.
4. Check the remote default branch and commit history after the push. If credentials or network access prevent a push, leave the work intact and report the exact blocker.

## Current checkpoint

The remote repository returned no refs when inspected. A local scaffold and initial scoring, anti-cheat, authentication, and realtime code have been started but have not yet passed installation, integration, or end-to-end verification. They are work in progress, not a completed milestone.
