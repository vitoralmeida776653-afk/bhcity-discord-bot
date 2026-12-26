
const { Client, GatewayIntentBits, PermissionFlagsBits, ChannelType, SlashCommandBuilder, REST, Routes } = require('discord.js');
const config = require('./config');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.once('ready', () => {
  console.log(`BH CITY conectado como ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === 'ping') {
    return interaction.reply('Pong! BH CITY está funcionando.');
  }

  if (interaction.commandName === 'configurar') {
    if (!interaction.memberPermissions.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({ content: 'Você precisa ser administrador.', ephemeral: true });
    }

    await interaction.deferReply({ ephemeral: true });

    const guild = interaction.guild;

    for (const role of config.roles) {
      if (!guild.roles.cache.some(r => r.name === role.name)) {
        await guild.roles.create({ name: role.name });
      }
    }

    for (const category of config.categories) {
      let parent = guild.channels.cache.find(
        c => c.name === category.name && c.type === ChannelType.GuildCategory
      );

      if (!parent) {
        parent = await guild.channels.create({
          name: category.name,
          type: ChannelType.GuildCategory
        });
      }

      for (const channelName of category.channels) {
        const exists = guild.channels.cache.some(
          c => c.name === channelName && c.parentId === parent.id
        );

        if (!exists) {
          await guild.channels.create({
            name: channelName,
            type: ChannelType.GuildText,
            parent: parent.id
          });
        }
      }
    }

    return interaction.editReply('Configuração básica do BH CITY concluída!');
  }
});

client.login(process.env.DISCORD_TOKEN);
