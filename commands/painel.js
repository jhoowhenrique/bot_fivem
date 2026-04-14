import { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("painel")
    .setDescription("Painel de whitelist"),

  async execute(interaction) {

    const embed = new EmbedBuilder()
      .setColor("#5865F2")
      .setTitle("📝 Faça sua Allowlist no FiveM!")
      .setDescription(
        "Antes de iniciar o preenchimento da allowlist, recomendamos que leia atentamente todas as regras do servidor para evitar problemas futuros.\n\n" +
        "📌 Após estar ciente de todas as regras, clique no botão abaixo para iniciar a allowlist e garantir sua entrada no servidor."
      )
      .setImage("https://i.imgur.com/8h2u9cG.png") // 🔥 troca pela sua imagem
      .setFooter({ text: "Berno City © Todos os direitos reservados" });

    const row = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setLabel("📄 Iniciar Allowlist")
          .setStyle(ButtonStyle.Primary)
          .setCustomId("iniciar_whitelist"),

        new ButtonBuilder()
          .setLabel("📜 Regras do Servidor")
          .setStyle(ButtonStyle.Link)
          .setURL("https://berno-city.vercel.app"),

        new ButtonBuilder()
          .setLabel("🔑 Aplicar Código")
          .setStyle(ButtonStyle.Success)
          .setCustomId("atena")
      );

    await interaction.reply({
      embeds: [embed],
      components: [row]
    });
  }
};