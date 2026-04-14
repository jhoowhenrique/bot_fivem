import { SlashCommandBuilder } from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("aprovar")
    .setDescription("Aprovar whitelist")
    .addUserOption(option =>
      option.setName("usuario")
        .setDescription("Usuário")
        .setRequired(true)
    ),

  async execute(interaction) {

    const user = interaction.options.getUser("usuario");
    const member = interaction.guild.members.cache.get(user.id);

    const cargo = interaction.guild.roles.cache.find(r => r.name === "Whitelist");

    await member.roles.add(cargo);

    await interaction.reply(`✅ ${user.tag} aprovado!`);
  }
};