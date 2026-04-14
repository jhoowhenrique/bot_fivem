import {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder
} from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("ticket")
    .setDescription("Central de atendimento do servidor"),

  async execute(interaction) {

    // 🎨 EMBED PRINCIPAL
    const embed = new EmbedBuilder()
      .setColor("#0f172a")
      .setTitle("💬 Central de Atendimento • Berno City")
      .setDescription(
        "Selecione abaixo o tipo de atendimento:\n\n" +
        "🆘 **Suporte** → dúvidas e ajuda\n" +
        "🚨 **Denúncia** → reportar jogador\n" +
        "💎 **VIP / Loja** → compras\n\n" +
        "⏱️ Nossa equipe responderá o mais rápido possível."
      )
      .setImage("https://i.imgur.com/yU6z1YL.png") // 👈 coloca sua imagem aqui
      .setFooter({ text: "Berno City • Atendimento" });

    // 📂 MENU DIRETO (ESTILO SERVIDOR GRANDE)
    const menu = new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId("selecionar_ticket")
        .setPlaceholder("📂 Selecione o tipo de ticket")
        .addOptions([
          {
            label: "Suporte",
            description: "Dúvidas gerais",
            value: "suporte",
            emoji: "🆘"
          },
          {
            label: "Denúncia",
            description: "Reportar jogador",
            value: "denuncia",
            emoji: "🚨"
          },
          {
            label: "VIP / Loja",
            description: "Compras e benefícios",
            value: "vip",
            emoji: "💎"
          }
        ])
    );


    await interaction.reply({
  embeds: [embed],
  components: [menu]
});
  }
};