import { Client, Events, MessageFlags } from "discord.js";
import * as blimp from "./commands/blimp.js";
import * as whoami from "./commands/whoami.js";

const commands = new Map([
  [blimp.data.name, blimp],
  [whoami.data.name, whoami],
]);

export function createClient() {
  // No privileged intents are needed: interactions are delivered over the
  // gateway regardless of intents, which is all this app uses.
  const client = new Client({ intents: [] });

  client.once(Events.ClientReady, (readyClient) => {
    console.log(`Logged in as ${readyClient.user.tag}`);
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;

    const command = commands.get(interaction.commandName);
    if (!command) return;

    try {
      await command.execute(interaction);
    } catch (error) {
      console.error(`Error running /${interaction.commandName}:`, error);
      const message = {
        content: "Something went wrong handling that command.",
        flags: MessageFlags.Ephemeral,
      };
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(message).catch(() => {});
      } else {
        await interaction.reply(message).catch(() => {});
      }
    }
  });

  return client;
}

export { commands };
