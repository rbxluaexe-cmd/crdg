# CRDG Discord Bot

A user-installable Discord app for **CRDG** ("Cart Ride around a 75 KW Diesel Generator").

It currently does two things:

- **`/blimp`** — live blimp status: whether the in-game blimp is here right now (and when
  it leaves) or when the next one arrives, plus today's full schedule. Times render in each
  viewer's local timezone using Discord's native timestamps, so the countdown updates live
  with no polling.
- **`/whoami`** — shows your Discord identity (username, display name, user ID, avatar).
  This is a placeholder for the future website "Login with Discord" (OAuth) flow.

Because it is installed as a **user app**, it works in DMs, group DMs, and any server —
even ones the bot itself hasn't joined.

## How blimp status works

The schedule is fixed and computed entirely from the clock (ported from the
[reed timer](https://devx6thello.github.io/)), so the bot makes **no network requests** to
determine status. The blimp arrives in four daily windows on the game's fixed UTC-4 clock:

| Window  | Arrives | Leaves |
| ------- | ------- | ------ |
| Blimp 1 | 02:00   | 02:45  |
| Blimp 2 | 07:10   | 08:45  |
| Blimp 3 | 14:00   | 14:15  |
| Blimp 4 | 19:10   | 20:45  |

> The reference timer uses a fixed UTC-4 offset and does not adjust for US daylight-saving
> changes. This bot replicates that exactly. See the note in `src/blimp.js` if you ever want
> true DST-aware US Eastern time.

## Project layout

```
index.js                 Entry point (boots the gateway client)
src/client.js            Client setup + interaction router
src/deploy-commands.js   Registers global slash commands (run once after changes)
src/blimp.js             Schedule + computeBlimpStatus()
src/commands/blimp.js    /blimp
src/commands/whoami.js   /whoami
test/blimp.test.js       Offline tests
```

## Run locally

Requires Node.js 18+.

```bash
npm install
cp .env.example .env       # then fill in DISCORD_TOKEN and DISCORD_CLIENT_ID
npm run register          # publish the slash commands (run once, and after editing commands)
npm start                 # start the bot
npm test                  # run the offline logic tests
```

## Discord Developer Portal setup (one time)

1. Create an application at <https://discord.com/developers/applications>.
2. **Bot** tab → add a bot, copy the **token** into `DISCORD_TOKEN`.
3. **General Information** → copy the **Application ID** into `DISCORD_CLIENT_ID`.
4. **Installation** tab:
   - Under **Installation Contexts**, enable **User Install** (and Guild Install if you also
     want server installs).
   - **Install Link** → "Discord Provided Link".
   - **Default Install Settings** → User Install scopes: `applications.commands`
     (add `bot` as well for Guild Install).
5. Open the generated install link to add the app to your account, then run `/blimp`.

No privileged gateway intents are required.

## Deploy on Cybrancee

1. Create a **Discord Bot** server and, on the **Startup** page, select a **Node.js 18+**
   Docker image and set the **BOT JS FILE** to `index.js`.
2. Add environment variables `DISCORD_TOKEN` and `DISCORD_CLIENT_ID` in the panel (do not
   commit a `.env`).
3. Pull this `bot` branch via the panel's **Git integration** (or upload the files).
4. Ensure dependencies install (`npm install` / the panel's dependencies field) so
   `discord.js` and `dotenv` are present.
5. From the console, run `node src/deploy-commands.js` **once** to register the commands,
   then start the bot (`node index.js`). It then runs 24/7.

## Roadmap

- A companion **website** with full Discord **OAuth** login (separate `website` branch).
- `/whoami` becomes the bridge into that login once the site exists.
