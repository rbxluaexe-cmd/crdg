import "dotenv/config";
import { REST, Routes } from "discord.js";
import * as blimp from "./commands/blimp.js";
import * as whoami from "./commands/whoami.js";

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.DISCORD_CLIENT_ID;

if (!token || !clientId) {
  console.error("Missing DISCORD_TOKEN or DISCORD_CLIENT_ID in the environment.");
  process.exit(1);
}

const commands = [blimp.data, whoami.data];

const rest = new REST({ version: "10" }).setToken(token);

try {
  console.log(`Registering ${commands.length} global command(s)...`);
  const result = await rest.put(Routes.applicationCommands(clientId), { body: commands });
  console.log(`Successfully registered ${result.length} command(s).`);
} catch (error) {
  console.error("Failed to register commands:", error);
  process.exit(1);
}
