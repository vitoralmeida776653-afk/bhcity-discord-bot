const { REST, Routes } = require('discord.js');
const config = require('./config');
const commands = require('./commands');

async function deploy() {
  if (!config.token || !config.clientId || !config.guildId) {
    console.error('[DEPLOY] Variáveis DISCORD_TOKEN, CLIENT_ID ou GUILD_ID ausentes.');
    return;
  }

  const rest = new REST({ version: '10' }).setToken(config.token);
  try {
    console.log(`[DEPLOY] Registrando ${commands.length} comandos slash na guild ${config.guildId}...`);
    await rest.put(
      Routes.applicationGuildCommands(config.clientId, config.guildId),
      { body: commands }
    );
    console.log('[DEPLOY] Comandos registrados com sucesso!');
  } catch (err) {
    console.error('[DEPLOY] Erro ao registrar comandos:', err);
  }
}

deploy();
