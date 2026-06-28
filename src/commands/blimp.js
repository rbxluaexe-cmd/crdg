import { EmbedBuilder } from "discord.js";
import { computeBlimpStatus } from "../blimp.js";

// integration_types: [0, 1] = Guild install + User install
// contexts: [0, 1, 2] = Guild, Bot DM, Private channel / Group DM
export const data = {
  name: "blimp",
  description: "Live CRDG blimp status — when it arrives and when it leaves.",
  type: 1,
  integration_types: [0, 1],
  contexts: [0, 1, 2],
};

export async function execute(interaction) {
  const status = computeBlimpStatus();

  const embed = new EmbedBuilder()
    .setTitle("🛩️ CRDG Blimp Tracker")
    .setColor(status.active ? 0x2ecc71 : 0xe67e22);

  if (status.active) {
    embed.setDescription(
      `🟢 **The blimp is here!** (${status.label})\n` +
        `Leaves <t:${status.targetUnix}:R> — at <t:${status.targetUnix}:t>.`
    );
  } else {
    embed.setDescription(
      `🟡 **Waiting for the next blimp** (${status.label})\n` +
        `Arrives <t:${status.targetUnix}:R> — at <t:${status.targetUnix}:t>.`
    );
  }

  const scheduleLines = status.schedule.map(
    (window) =>
      `${window.current ? "➡️ " : "• "}**${window.label}** — ` +
      `<t:${window.startUnix}:t>–<t:${window.endUnix}:t>`
  );

  embed.addFields({
    name: "Today's schedule",
    value: scheduleLines.join("\n"),
  });
  embed.setFooter({
    text: "Times shown in your local timezone • based on the game's fixed clock",
  });

  await interaction.reply({ embeds: [embed] });
}
