# CRDG Website

Companion website for **CRDG** ("Cart Ride around a 75 KW Diesel Generator").

> 🚧 **Placeholder.** This branch is reserved for the website and is not built yet.
> Active development right now is on the [`bot`](../../tree/bot) branch (the Discord bot).

## Planned scope

- **Login with Discord (OAuth2)** — the real identity flow that the bot's `/whoami`
  command currently stands in for.
- Surface CRDG info (e.g. live **blimp** status) shared with the bot's logic.

## Relationship to the bot

The Discord bot lives on the `bot` branch. The blimp schedule logic there
(`src/blimp.js`) is intended to be reused/shared by this site when it's built, so the bot
and website report the same status.

When work starts here, this README will be replaced with real setup and deploy
instructions.
