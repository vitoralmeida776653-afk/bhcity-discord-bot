const { Client, GatewayIntentBits, Partials, Events } = require('discord.js');
const config = require('./config');
const { getDb } = require('./database/db');
const { handleButton, handleModal, handleSlashCommand } = require('./handlers/interactions');
const { baseEmbed } = require('./utils/embeds');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel, Partials.Message, Partials.User]
});

client.once(Events.ClientReady, async (c) => {
  await getDb();
  console.log(`[BH CITY RP] Bot online como ${c.user.tag} | Banco de dados SQLite pronto.`);
});

// Entrada obrigatória: cargo Não Verificado + Boas-vindas
client.on(Events.GuildMemberAdd, async (member) => {
  try {
    const unverifiedRole = member.guild.roles.cache.find(r => r.name === '🔒 Não Verificado');
    if (unverifiedRole) {
      await member.roles.add(unverifiedRole).catch(() => {});
    }

    const welcomeChannel = member.guild.channels.cache.find(c => c.name === '👋・boas-vindas');
    if (welcomeChannel) {
      const embed = baseEmbed(
        '👋 Bem-vindo ao BH CITY RP!',
        `Olá ${member}! Para liberar o acesso aos canais da comunidade, vá até o canal **📝・iniciar-cadastro** e clique em **INICIAR MEU CADASTRO**.`
      );
      await welcomeChannel.send({ content: `${member}`, embeds: [embed] }).catch(() => {});
    }
  } catch (err) {
    console.error('[GuildMemberAdd] Erro:', err);
  }
});

// Roteamento central de interações
client.on(Events.InteractionCreate, async (interaction) => {
  try {
    if (interaction.isChatInputCommand()) {
      await handleSlashCommand(interaction);
    } else if (interaction.isButton()) {
      await handleButton(interaction);
    } else if (interaction.isModalSubmit()) {
      await handleModal(interaction);
    }
  } catch (err) {
    console.error('[InteractionCreate] Erro:', err);
    const msg = { content: '❌ Ocorreu um erro ao processar esta interação.', ephemeral: true };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(msg).catch(() => {});
    } else {
      await interaction.reply(msg).catch(() => {});
    }
  }
});

// Tratamento global de erros
process.on('unhandledRejection', (reason) => console.error('[UnhandledRejection]', reason));
process.on('uncaughtException', (err) => console.error('[UncaughtException]', err));

if (!config.token) {
  console.error('[ERRO] DISCORD_TOKEN não definido nas variáveis de ambiente.');
  process.exit(1);
}

client.login(config.token);
