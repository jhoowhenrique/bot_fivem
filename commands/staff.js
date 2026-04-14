import {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} from "discord.js";

// 🔒 ID DO CARGO STAFF
const STAFF_ROLE_ID = "1468692690303717540";

export default {
  data: new SlashCommandBuilder()
    .setName("staff")
    .setDescription("Painel administrativo do servidor"),

  async execute(interaction) {

    // 🔒 VERIFICAÇÃO POR CARGO
    if (!interaction.member.roles.cache.has(STAFF_ROLE_ID)) {
      return interaction.reply({
        content: "❌ Você não tem permissão.",
        ephemeral: true
      });
    }

    const embed = new EmbedBuilder()
      .setColor("#5865F2")
      .setTitle("🛠️ Painel Staff • Berno City")
      .setDescription(
        "Controle administrativo do servidor:\n\n" +
        "📋 **Whitelist**\n" +
        "📢 **Anúncios**\n" +
        "🧹 **Limpeza de chat**\n" +
        "👑 **Gerenciar cargos**"
      )
      .setFooter({ text: "Berno City • Staff System" });

    const row1 = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("admin_whitelist")
        .setLabel("Whitelist")
        .setStyle(ButtonStyle.Primary),

      new ButtonBuilder()
        .setCustomId("admin_anuncio")
        .setLabel("Anunciar")
        .setStyle(ButtonStyle.Success),

      new ButtonBuilder()
        .setCustomId("admin_clear")
        .setLabel("Limpar Chat")
        .setStyle(ButtonStyle.Danger)
    );

    const row2 = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("admin_cargo")
        .setLabel("Dar Cargo")
        .setStyle(ButtonStyle.Secondary),

      new ButtonBuilder()
        .setCustomId("admin_ticket")
        .setLabel("Tickets")
        .setStyle(ButtonStyle.Secondary)
    );

    await interaction.reply({
      embeds: [embed],
      components: [row1, row2],
      ephemeral: true
    });
  }
};