# Demo recording guide

This is a checklist for recording the required 3–5 minute demonstration. It is not a recording or evidence that every scenario has been completed. Use a seeded test database, not real user accounts or race data.

1. Start the frontend, backend and MongoDB using the README. Show the home page and sign in with `racer1@demo.com` / `Racer@123`.
2. Create a private room, choose a mode and capacity, and copy its invite link. Join from a second browser session as a guest or as another demo racer. Start the race and show the synced countdown and both progress lanes.
3. Type the text and show the server-calculated results, accuracy and speed chart. Show the profile and leaderboard. A racer needs ten completed, unflagged races across all modes to qualify; seeded history is synthetic and must be described as demo data.
4. Run the bot from a separate terminal while the host waits in a private room. Replace `ROOM_CODE` with the actual six-character code and adjust the API origin if needed:

   ```sh
   cd /path/to/typerace
   BOT_TOKEN=$(curl -s -X POST http://localhost:5000/api/v1/auth/login \
     -H 'Content-Type: application/json' \
     -d '{"email":"racer2@demo.com","password":"Racer@123"}' | node -pe 'JSON.parse(require("fs").readFileSync(0,"utf8")).data.token')
   API=http://localhost:5000 CODE=ROOM_CODE TOKEN="$BOT_TOKEN" node server/scripts/bot.js
   ```

   Start the room after the bot joins. Finish as the host so the results appear promptly. Show the bot's flag and explain that flagged results are excluded from rankings pending review. The script targets roughly 400 WPM; actual detection depends on the recorded events.
5. Sign in as `admin@demo.com` / `Admin@123`, open **Admin → Flags**, show the flag and replay, then demonstrate confirm or dismiss. If a verified personal-best replay exists for a text, show it in Practice; otherwise record a clean run first.
6. Run `API=http://localhost:5000 ROUNDS=50 node loadtest/race.mjs` against an isolated, seeded test server and capture its actual output. Explain that the committed local result is not a production or internet-latency measurement.
7. Narrate the architecture: the client batches keys, the server replays them, calculates the score and runs checks, and MongoDB stores results. Do not show real `.env` contents or credentials in the recording.
