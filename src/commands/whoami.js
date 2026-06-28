import { EmbedBuilder, MessageFlags } from "discord.js";

// Placeholder for the future website "Login with Discord" flow. For now it simply
// confirms the caller's Discord identity using the interaction context (no OAuth).
export const data = {
  name: "whoami",
  description: "Show your Discord identity (placeholder for website login).",
  type: 1,
  integration_types: [0, 1],
  contexts: [0, 1, 2],
};

export async function execute(interaction) {
  const user = interaction.user;

  const embed = new EmbedBuilder()
    .setTitle("Your Discord identity")
    .setColor(0x5865f2)
    .setThumbnail(user.displayAvatarURL({ size: 128 }))
    .addFields(
      { name: "Username", value: user.username, inline: true },
      { name: "Display name", value: user.globalName ?? "—", inline: true },
      { name: "User ID", value: user.id, inline: false }
    )
    .setFooter({
      text: "Website OAuth login is coming soon — for now this just confirms who you are.",
    });

  await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
}
