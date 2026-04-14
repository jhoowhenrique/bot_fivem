import { SlashCommandBuilder } from "discord.js";

function getCanal(guild, nome) {
  return guild.channels.cache.find(c => c.name === nome);
}

export default {
  data: new SlashCommandBuilder()
    .setName("whitelist")
    .setDescription("Enviar para whitelist"),

  async execute(interaction) {

    const canal = getCanal(interaction.guild, "wl");

    if (!canal) {
      return interaction.reply({
        content: "❌ Canal wl não encontrado.",
        ephemeral: true
      });
    }

    canal.send(`📋 Nova whitelist de ${interaction.user}`);

    await interaction.reply({
      content: "✅ Enviado para whitelist!",
      ephemeral: true
    });
  }
};