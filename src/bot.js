
const {
  Client,
  GatewayIntentBits,
  SlashCommandBuilder,
  REST,
  Routes,
  PermissionFlagsBits,
  ChannelType,
  OverwriteType
} = require('discord.js');

const config = require('./config');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const commands = [
  new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Verifica se o BH CITY está online'),

  new SlashCommandBuilder()
    .setName('configurar')
    .setDescription('Reconstrói a estrutura do BH CITY')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
];

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

client.once('ready', () => {
  console.log(`BH CITY conectado como ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === 'ping') {
    return interaction.reply({
      content: '🏙️ BH CITY está online!',
      ephemeral: true
    });
  }

  if (interaction.commandName !== 'configurar') return;

  if (interaction.user.id !== interaction.guild.ownerId) {
    return interaction.reply({
      content: '⛔ Somente o dono do servidor pode reconstruir o BH CITY.',
      ephemeral: true
    });
  }

  await interaction.reply({
    content: '🏗️ Reconstruindo o BH CITY. Aguarde...',
    ephemeral: true
  });

  const guild = interaction.guild;

  try {
    // Criar ou localizar cargos
    const roles = {};

    for (const item of config.roles) {
      let role = guild.roles.cache.find(r => r.name === item.name);

      if (!role) {
        role = await guild.roles.create({
          name: item.name,
          reason: 'Configuração oficial BH CITY'
        });
      }

      roles[item.name] = role;
      await sleep(350);
    }

    const everyone = guild.roles.everyone;

    const owner = roles['👑 Dono do Jogo'];
    const secretary = roles['🏛️ Secretário de Segurança Pública'];
    const admin = roles['⚙️ Administrador Geral'];
    const moderator = roles['🛡️ Moderador Geral'];

    const policeRoles = config.roles
      .filter(r => r.name.startsWith('🚔 PMMG |'))
      .map(r => roles[r.name]);

    const prfRoles = config.roles
      .filter(r => r.name.startsWith('🚨 PRF |'))
      .map(r => roles[r.name]);

    const armyRoles = config.roles
      .filter(r => r.name.startsWith('🪖 EB |'))
      .map(r => roles[r.name]);

    const staffRoles = [owner, admin, moderator].filter(Boolean);
    const managementRoles = [owner, secretary, admin].filter(Boolean);

    function permissionsFor(categoryName) {
      const overwrites = [
        {
          id: everyone.id,
          deny: [PermissionFlagsBits.ViewChannel]
        },
        ...staffRoles.map(role => ({
          id: role.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
            PermissionFlagsBits.ManageChannels
          ]
        }))
      ];

      const allowRoles = (list, send = true) => {
        for (const role of list) {
          overwrites.push({
            id: role.id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.ReadMessageHistory,
              ...(send ? [PermissionFlagsBits.SendMessages] : [])
            ]
          });
        }
      };

      if (categoryName.includes('INFORMAÇÕES') ||
          categoryName.includes('ENTRADA') ||
          categoryName.includes('COMUNIDADE') ||
          categoryName.includes('INFLUENCIADORES') ||
          categoryName.includes('ATENDIMENTO')) {
        overwrites[0].allow = [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.ReadMessageHistory
        ];
      }

      if (categoryName.includes('ADMINISTRAÇÃO')) {
        allowRoles(managementRoles);
      }

      if (categoryName.includes('POLÍCIA MILITAR')) {
        allowRoles([...policeRoles, secretary]);
      }

      if (categoryName.includes('RODOVIÁRIA')) {
        allowRoles([...prfRoles, secretary]);
      }

      if (categoryName.includes('EXÉRCITO')) {
        allowRoles([...armyRoles, secretary]);
      }

      if (categoryName.includes('CORREGEDORIAS')) {
        // Denúncias podem ser visualizadas por todos.
        // A análise interna permanece restrita à equipe autorizada.
        overwrites[0].allow = [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.ReadMessageHistory,
          PermissionFlagsBits.SendMessages
        ];

        for (const role of managementRoles) {
          overwrites.push({
            id: role.id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages,
              PermissionFlagsBits.ReadMessageHistory
            ]
          });
        }
      }

      return overwrites;
    }

    // Remover todos os canais e categorias existentes.
    // Os cargos não serão excluídos.
    for (const channel of guild.channels.cache.values()) {
      await channel.delete('Reconstrução oficial do BH CITY');
      await sleep(500);
    }

    // Recriar categorias e canais
    for (const category of config.categories) {
      const parent = await guild.channels.create({
        name: category.name,
        type: ChannelType.GuildCategory,
        permissionOverwrites: permissionsFor(category.name)
      });

      await sleep(500);

      for (const channelName of category.channels) {
        const isVoice =
          channelName.includes('🔊') ||
          channelName.includes('📡');

        await guild.channels.create({
          name: channelName,
          type: isVoice
            ? ChannelType.GuildVoice
            : ChannelType.GuildText,
          parent: parent.id
        });

        await sleep(500);
      }
    }

    await interaction.editReply(
      '✅ Estrutura básica do BH CITY reconstruída! Os cargos existentes foram preservados.'
    );

  } catch (error) {
    console.error('Erro na configuração:', error);

    await interaction.editReply(
      '❌ Ocorreu um erro. Confira os logs do Railway.'
    );
  }
});

async function start() {
  const token = process.env.DISCORD_TOKEN;
  const clientId = process.env.CLIENT_ID;

  if (!token || !clientId) {
    throw new Error('DISCORD_TOKEN ou CLIENT_ID não configurado.');
  }

  const rest = new REST({ version: '10' }).setToken(token);

  await rest.put(
    Routes.applicationGuildCommands(clientId, process.env.GUILD_ID),
    { body: commands.map(command => command.toJSON()) }
  );

  await client.login(token);
}

start().catch(console.error);
