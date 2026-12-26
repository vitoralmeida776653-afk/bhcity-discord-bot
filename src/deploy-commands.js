const { REST, Routes, SlashCommandBuilder } = require('discord.js');

const commands = [
  new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Verifica se o bot está funcionando.'),

  new SlashCommandBuilder()
    .setName('configurar')
    .setDescription('Cria a estrutura inicial do servidor BH CITY.')
].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

async function main() {
  const clientId = process.env.CLIENT_ID;
  const guildId = process.env.GUILD_ID;

  if (!clientId || !guildId || !process.env.DISCORD_TOKEN) {
    throw new Error('Configure DISCORD_TOKEN, CLIENT_ID e GUILD_ID.');
  }

  await rest.put(
    Routes.applicationGuildCommands(clientId, guildId),
    { body: commands }
  );

  console.log('Comandos do BH CITY registrados!');
}

main().catch(console.error);
