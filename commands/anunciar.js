import {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits
} from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("anunciar")
    .setDescription("Anúncio profissional com múltiplos botões")

    .addChannelOption(option =>
      option.setName("canal")
        .setDescription("Canal do anúncio")
        .setRequired(true)
    )

    .addStringOption(option =>
      option.setName("mensagem")
        .setDescription("Mensagem")
        .setRequired(true)
    )

    .addStringOption(option =>
      option.setName("imagem")
        .setDescription("Link da imagem")
        .setRequired(false)
    )

    // 🔘 BOTÃO 1
    .addStringOption(option =>
      option.setName("botao1")
        .setDescription("Texto botão 1")
        .setRequired(false)
    )
    .addStringOption(option =>
      option.setName("link1")
        .setDescription("Link botão 1")
        .setRequired(false)
    )

    // 🔘 BOTÃO 2
    .addStringOption(option =>
      option.setName("botao2")
        .setDescription("Texto botão 2")
        .setRequired(false)
    )
    .addStringOption(option =>
      option.setName("link2")
        .setDescription("Link botão 2")
        .setRequired(false)
    )

    // 🔘 BOTÃO 3
    .addStringOption(option =>
      option.setName("botao3")
        .setDescription("Texto botão 3")
        .setRequired(false)
    )
    .addStringOption(option =>
      option.setName("link3")
        .setDescription("Link botão 3")
        .setRequired(false)
    )

    .addStringOption(option =>
      option.setName("ping")
        .setDescription("everyone ou here")
        .setRequired(false)
    )

    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {

    const canal = interaction.options.getChannel("canal");
    const mensagem = interaction.options.getString("mensagem");
    const imagem = interaction.options.getString("imagem");

    const botao1 = interaction.options.getString("botao1");
    const link1 = interaction.options.getString("link1");

    const botao2 = interaction.options.getString("botao2");
    const link2 = interaction.options.getString("link2");

    const botao3 = interaction.options.getString("botao3");
    const link3 = interaction.options.getString("link3");

    const ping = interaction.options.getString("ping");

    let pingTexto = "";
    if (ping === "everyone") pingTexto = "@everyone";
    if (ping === "here") pingTexto = "@here";

    const embed = new EmbedBuilder()
      .setColor("#5865F2")
      .setTitle("📢 ANÚNCIO OFICIAL")
      .setDescription(`🔥 ${mensagem}`)
      .setFooter({ text: "Berno City • Servidor Oficial" })
      .setTimestamp();

    if (imagem) embed.setImage(imagem);

    const botoes = [];

    if (botao1 && link1) {
      botoes.push(
        new ButtonBuilder()
          .setLabel(botao1)
          .setStyle(ButtonStyle.Link)
          .setURL(link1)
      );
    }

    if (botao2 && link2) {
      botoes.push(
        new ButtonBuilder()
          .setLabel(botao2)
          .setStyle(ButtonStyle.Link)
          .setURL(link2)
      );
    }

    if (botao3 && link3) {
      botoes.push(
        new ButtonBuilder()
          .setLabel(botao3)
          .setStyle(ButtonStyle.Link)
          .setURL(link3)
      );
    }

    const components = botoes.length
      ? [new ActionRowBuilder().addComponents(botoes)]
      : [];

    await canal.send({
      content: pingTexto,
      embeds: [embed],
      components: components
    });

    await interaction.reply({
      content: "✅ Anúncio enviado com multi botões!",
      ephemeral: true
    });
  }
};