import "dotenv/config";
import { createClient } from "./src/client.js";

const token = process.env.DISCORD_TOKEN;

if (!token) {
  console.error(
    "Missing DISCORD_TOKEN. Copy .env.example to .env and fill it in (or set it as a Cybrancee startup variable)."
  );
  process.exit(1);
}

const client = createClient();
client.login(token);
