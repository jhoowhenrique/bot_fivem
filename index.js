import { Client, GatewayIntentBits, Collection, ChannelType } from "discord.js";
import fs from "fs";
import dotenv from "dotenv";

import {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  EmbedBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder
} from "discord.js";

dotenv.config();

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.commands = new Collection();

// ================= CARREGAR COMANDOS =================
const commandFiles = fs.readdirSync("./commands").filter(file => file.endsWith(".js"));

for (const file of commandFiles) {
  const command = await import(`./commands/${file}`);
  client.commands.set(command.default.data.name, command.default);
}

client.once("clientReady", () => {
  console.log(`🔥 Bot online como ${client.user.tag}`);
});

// ================= CONFIG =================
const WL_CHANNEL_ID = "1493384238987481148";
const WHITELIST_ROLE_ID = "1479554425268736104";
const WL_APROVADOS_ID = "1468692690773348525";
const WL_REPROVADOS_ID = "1468692690773348526";

const STAFF_ROLE_ID = "1468692690303717540";
const LOG_TICKET_ID = "1468692694112141545";

const TICKET_CATEGORIAS = {
  suporte: { nome: "🆘・suporte", categoria: "1468692691381522652" },
  denuncia: { nome: "🚨・denuncia", categoria: "1468692693243920656" },
  vip: { nome: "💎・vip", categoria: "1468692692291555342" }
};

const cooldown = new Set();

// ================= FUNÇÕES AUXILIARES =================
function hasStaffRole(member) {
  return member.roles.cache.has(STAFF_ROLE_ID);
}

async function gerarTranscript(canal) {
  const mensagens = await canal.messages.fetch({ limit: 100 });
  const ordenadas = mensagens.sort((a, b) => a.createdTimestamp - b.createdTimestamp);

  let texto = `Transcript do canal #${canal.name}\n`;
  texto += `Gerado em: ${new Date().toLocaleString()}\n\n`;

  for (const [, msg] of ordenadas) {
    const data = new Date(msg.createdTimestamp).toLocaleString();
    const conteudo = msg.content?.trim() || "[sem texto]";
    texto += `[${data}] ${msg.author.tag}: ${conteudo}\n`;
  }

  if (ordenadas.size === 0) {
    texto += "Sem mensagens.";
  }

  return texto;
}

// ================= EVENTO PRINCIPAL =================
client.on("interactionCreate", async interaction => {
  // ================= SLASH COMMANDS =================
  if (interaction.isChatInputCommand()) {
    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    try {
      await command.execute(interaction);
    } catch (error) {
      console.error(error);

      if (interaction.deferred) {
        await interaction.editReply({
          content: "❌ Erro ao executar comando."
        });
      } else if (!interaction.replied) {
        await interaction.reply({
          content: "❌ Erro ao executar comando.",
          ephemeral: true
        });
      }
    }

    return;
  }

  // ================= BOTÕES =================
  if (interaction.isButton()) {
    // ===== WHITELIST: ABRIR FORMULÁRIO =====
    if (interaction.customId === "iniciar_whitelist") {
      if (cooldown.has(interaction.user.id)) {
        return interaction.reply({
          content: "⏳ Aguarde antes de enviar novamente.",
          ephemeral: true
        });
      }

      const modal = new ModalBuilder()
        .setCustomId("form_whitelist")
        .setTitle("📝 Formulário Whitelist");

      const nome = new TextInputBuilder()
        .setCustomId("nome")
        .setLabel("Seu nome no RP")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const idade = new TextInputBuilder()
        .setCustomId("idade")
        .setLabel("Sua idade")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const exp = new TextInputBuilder()
        .setCustomId("exp")
        .setLabel("Experiência em RP")
        .setStyle(TextInputStyle.Paragraph)
        .setRequired(true);

      modal.addComponents(
        new ActionRowBuilder().addComponents(nome),
        new ActionRowBuilder().addComponents(idade),
        new ActionRowBuilder().addComponents(exp)
      );

      return interaction.showModal(modal);
    }

    // ===== WHITELIST: APROVAR / RECUSAR =====
    if (interaction.customId.startsWith("aprovar_") || interaction.customId.startsWith("recusar_")) {
      if (!hasStaffRole(interaction.member)) {
        return interaction.reply({
          content: "❌ Sem permissão.",
          ephemeral: true
        });
      }

      const mensagem = interaction.message;
      const embedOriginal = mensagem.embeds[0];
      if (!embedOriginal) {
        return interaction.reply({
          content: "❌ Embed da whitelist não encontrado.",
          ephemeral: true
        });
      }

      const embed = EmbedBuilder.from(embedOriginal);
      const userId = interaction.customId.split("_")[1];

      if (interaction.customId.startsWith("aprovar_")) {
        const member = await interaction.guild.members.fetch(userId).catch(() => null);
        const cargo = interaction.guild.roles.cache.get(WHITELIST_ROLE_ID);

        if (!member) {
          return interaction.reply({
            content: "❌ Usuário não encontrado no servidor.",
            ephemeral: true
          });
        }

        if (cargo) {
          await member.roles.add(cargo).catch(() => null);
        }

        embed
          .setColor("Green")
          .setFooter({ text: `Aprovado por ${interaction.user.tag}` });

        await mensagem.edit({
          embeds: [embed],
          components: []
        });

        const canalAprovados = interaction.guild.channels.cache.get(WL_APROVADOS_ID);
        if (canalAprovados) {
          await canalAprovados.send(`✅ <@${userId}> aprovado por ${interaction.user}`);
        }

        try {
          await member.send("🎉 Você foi aprovado na whitelist da Berno City!");
        } catch {}

        return interaction.reply({
          content: `✅ ${member.user.tag} aprovado!`
        });
      }

      if (interaction.customId.startsWith("recusar_")) {
        embed
          .setColor("Red")
          .setFooter({ text: `Reprovado por ${interaction.user.tag}` });

        await mensagem.edit({
          embeds: [embed],
          components: []
        });

        const canalReprovados = interaction.guild.channels.cache.get(WL_REPROVADOS_ID);
        if (canalReprovados) {
          await canalReprovados.send(`❌ <@${userId}> reprovado por ${interaction.user}`);
        }

        try {
          const member = await interaction.guild.members.fetch(userId);
          await member.send("❌ Sua whitelist foi reprovada. Procure a staff para mais informações.");
        } catch {}

        return interaction.reply({
          content: `❌ <@${userId}> recusado.`
        });
      }
    }

    // ===== STAFF PANEL =====
    if (interaction.customId.startsWith("admin_")) {
      if (!hasStaffRole(interaction.member)) {
        return interaction.reply({
          content: "❌ Sem permissão.",
          ephemeral: true
        });
      }

      if (interaction.customId === "admin_clear") {
        await interaction.deferReply({ ephemeral: true });

        const msgs = await interaction.channel.bulkDelete(100, true).catch(() => null);

        return interaction.editReply({
          content: msgs
            ? `🧹 ${msgs.size} mensagens apagadas.`
            : "❌ Não foi possível limpar as mensagens."
        });
      }

      if (interaction.customId === "admin_anuncio") {
        return interaction.reply({
          content: "📢 Use /anunciar para enviar anúncios.",
          ephemeral: true
        });
      }

      if (interaction.customId === "admin_whitelist") {
        return interaction.reply({
          content: "📋 Use o painel principal de whitelist para os jogadores.",
          ephemeral: true
        });
      }

      if (interaction.customId === "admin_cargo") {
        return interaction.reply({
          content: "👑 Sistema de cargos em breve.",
          ephemeral: true
        });
      }

      if (interaction.customId === "admin_ticket") {
        return interaction.reply({
          content: "🎟️ Use /ticket para abrir o painel de tickets.",
          ephemeral: true
        });
      }
    }

    // ===== TICKET: ABRIR MENU =====
    if (interaction.customId === "abrir_ticket") {
      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId("selecionar_ticket")
          .setPlaceholder("📂 Escolha o tipo do ticket")
          .addOptions([
            { label: "Suporte", value: "suporte", emoji: "🆘", description: "Dúvidas e ajuda geral" },
            { label: "Denúncia", value: "denuncia", emoji: "🚨", description: "Reportar jogador" },
            { label: "VIP", value: "vip", emoji: "💎", description: "Compras e benefícios" }
          ])
      );

      return interaction.reply({
        content: "📂 Escolha o tipo de ticket:",
        components: [menu],
        ephemeral: true
      });
    }

    // ===== TICKET: FECHAR =====
    if (interaction.customId === "fechar_ticket") {
      if (!hasStaffRole(interaction.member)) {
        return interaction.reply({
          content: "❌ Apenas a staff pode fechar tickets.",
          ephemeral: true
        });
      }

      await interaction.deferReply({ ephemeral: true });

      const canal = interaction.channel;
      const transcript = await gerarTranscript(canal);
      const logCanal = interaction.guild.channels.cache.get(LOG_TICKET_ID);

      if (logCanal) {
        const embed = new EmbedBuilder()
          .setColor("Red")
          .setTitle("📁 Ticket Fechado")
          .addFields(
            { name: "Canal", value: canal.name, inline: true },
            { name: "Fechado por", value: interaction.user.tag, inline: true }
          )
          .setTimestamp();

        await logCanal.send({
          embeds: [embed],
          files: [
            {
              attachment: Buffer.from(transcript, "utf-8"),
              name: `${canal.name}.txt`
            }
          ]
        });
      }

      await interaction.editReply({
        content: "🔒 Ticket será fechado em 4 segundos..."
      });

      setTimeout(() => {
        canal.delete().catch(() => null);
      }, 4000);

      return;
    }
  }

  // ================= SELECT MENU =================
  if (interaction.isStringSelectMenu() && interaction.customId === "selecionar_ticket") {
    const tipo = interaction.values[0];
    const config = TICKET_CATEGORIAS[tipo];

    if (!config) {
      return interaction.reply({
        content: "❌ Categoria inválida.",
        ephemeral: true
      });
    }

    const existente = interaction.guild.channels.cache.find(
      c =>
        c.parentId === config.categoria &&
        c.name === `${tipo}-${interaction.user.username.toLowerCase()}`
    );

    if (existente) {
      return interaction.reply({
        content: `❌ Você já possui um ticket aberto: ${existente}`,
        ephemeral: true
      });
    }

    const canal = await interaction.guild.channels.create({
      name: `${tipo}-${interaction.user.username.toLowerCase()}`,
      type: ChannelType.GuildText,
      parent: config.categoria,
      permissionOverwrites: [
        {
          id: interaction.guild.id,
          deny: ["ViewChannel"]
        },
        {
          id: interaction.user.id,
          allow: ["ViewChannel", "SendMessages", "ReadMessageHistory"]
        },
        {
          id: STAFF_ROLE_ID,
          allow: ["ViewChannel", "SendMessages", "ReadMessageHistory"]
        }
      ]
    });

    const embed = new EmbedBuilder()
      .setColor("#2b2d31")
      .setTitle(`🎟️ Ticket • ${config.nome}`)
      .setDescription(
        `Olá ${interaction.user}, descreva seu problema com o máximo de detalhes.\n\n` +
          "🔔 Aguarde o atendimento da equipe.\n" +
          "🔒 Quando finalizar, a staff poderá fechar este ticket."
      )
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("fechar_ticket")
        .setLabel("Fechar Ticket")
        .setStyle(ButtonStyle.Danger)
    );

    await canal.send({
      content: `${interaction.user} | <@&${STAFF_ROLE_ID}>`,
      embeds: [embed],
      components: [row]
    });

    return interaction.reply({
      content: `✅ Ticket criado: ${canal}`,
      ephemeral: true
    });
  }

  // ================= MODAL WHITELIST =================
  if (interaction.isModalSubmit() && interaction.customId === "form_whitelist") {
    await interaction.deferReply({ ephemeral: true });

    cooldown.add(interaction.user.id);
    setTimeout(() => cooldown.delete(interaction.user.id), 60000);

    const canal = interaction.guild.channels.cache.get(WL_CHANNEL_ID);

    if (!canal) {
      return interaction.editReply({
        content: "❌ Canal de whitelist não encontrado."
      });
    }

    const embed = new EmbedBuilder()
      .setColor("#5865F2")
      .setTitle("📋 Nova Whitelist")
      .addFields(
        { name: "👤 Usuário", value: `${interaction.user}` },
        { name: "📛 Nome", value: interaction.fields.getTextInputValue("nome") },
        { name: "🎂 Idade", value: interaction.fields.getTextInputValue("idade") },
        { name: "🎮 Experiência", value: interaction.fields.getTextInputValue("exp") }
      )
      .setFooter({ text: "Aguardando aprovação..." })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`aprovar_${interaction.user.id}`)
        .setLabel("Aprovar")
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId(`recusar_${interaction.user.id}`)
        .setLabel("Recusar")
        .setStyle(ButtonStyle.Danger)
    );

    await canal.send({
      embeds: [embed],
      components: [row]
    });

    return interaction.editReply({
      content: "✅ Formulário enviado com sucesso!"
    });
  }
});

client.login(process.env.TOKEN);