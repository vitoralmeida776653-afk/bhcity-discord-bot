require('dotenv').config();
const { REST, Routes, SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
if (!process.env.DISCORD_TOKEN || !process.env.CLIENT_ID || !process.env.GUILD_ID) {
  console.error('Preencha DISCORD_TOKEN, CLIENT_ID e GUILD_ID no arquivo .env.'); process.exit(1);
}
const commands = [
  new SlashCommandBuilder().setName('configurar').setDescription('Cria a estrutura inicial do servidor BH City.').setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  new SlashCommandBuilder().setName('painel').setDescription('Publica o painel de atendimento BH City.').setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName('fechar-ticket').setDescription('Fecha o ticket atual.').setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
].map(c => c.toJSON());
const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
(async () => {
  try { await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID), { body: commands }); console.log('Comandos publicados.'); }
  catch (e) { console.error(e); process.exit(1); }
})();
