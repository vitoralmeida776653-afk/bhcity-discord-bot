
const {
  Client,
  GatewayIntentBits,
  SlashCommandBuilder,
  REST,
  Routes,
  PermissionFlagsBits,
  ChannelType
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
  console.log(`🏙️ BH CITY conectado como ${client.user.tag}`);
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

  if (interaction.guild.ownerId !== interaction.user.id) {
    return interaction.reply({
      content: '⛔ Somente o dono do servidor pode executar este comando.',
      ephemeral: true
    });
  }

  await interaction.reply({
    content: '🏗️ Iniciando a reconstrução do BH CITY...',
    ephemeral: true
  });

  const guild = interaction.guild;

  try {
    // 1. Criar cargos
    const roles = {};

    for (const item of config.roles) {
      let role = guild.roles.cache.find(r => r.name === item.name);

      if (!role) {
        role = await guild.roles.create({
          name: item.name,
          reason: 'Estrutura oficial do BH CITY'
        });
      }

      roles[item.name] = role;
      await sleep(300);
    }

    // 2. Identificar cargos administrativos e corporativos
    const owner = roles['👑 Dono do Jogo'];
    const secretary = roles['🏛️ Secretário de Segurança Pública'];
    const admin = roles['⚙️ Administrador Geral'];
    const moderator = roles['🛡️ Moderador Geral'];

    const staffRoles = [owner, admin, moderator].filter(Boolean);

    const managementRoles = [
      owner,
      secretary,
      admin
    ].filter(Boolean);

    const policeRoles = config.roles
      .filter(r => r.name.startsWith('🚔 PMMG |'))
      .map(r => roles[r.name]);

    const prfRoles = config.roles
      .filter(r => r.name.startsWith('🚨 PRF |'))
      .map(r => roles[r.name]);

    const armyRoles = config.roles
      .filter(r => r.name.startsWith('🪖 EB |'))
      .map(r => roles[r.name]);

    const everyone = guild.roles.everyone;

    // 3. Configurar permissões das categorias
    function getCategoryPermissions(name) {
      const permissions = [
        {
          id: everyone.id,
          deny: [PermissionFlagsBits.ViewChannel]
        }
      ];

      for (const role of staffRoles) {
        permissions.push({
          id: role.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
            PermissionFlagsBits.ManageChannels
          ]
        });
      }

      function allowRoles(list) {
        for (const role of list.filter(Boolean)) {
          permissions.push({
            id: role.id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages,
              PermissionFlagsBits.ReadMessageHistory,
              PermissionFlagsBits.Connect,
              PermissionFlagsBits.Speak
            ]
          });
        }
      }

      const publicCategories = [
        'INFORMAÇÕES',
        'ENTRADA',
        'COMUNIDADE',
        'INFLUENCIADORES',
        'ATENDIMENTO'
      ];

      if (publicCategories.some(item => name.includes(item))) {
        permissions[0].allow = [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.ReadMessageHistory
        ];
      }

      if (name.includes('ADMINISTRAÇÃO')) {
        allowRoles(managementRoles);
      }

      if (name.includes('POLÍCIA MILITAR')) {
        allowRoles([...policeRoles, secretary]);
      }

      if (name.includes('RODOVIÁRIA')) {
        allowRoles([...prfRoles, secretary]);
      }

      if (name.includes('EXÉRCITO')) {
        allowRoles([...armyRoles, secretary]);
      }

      if (name.includes('CORREGEDORIAS')) {
        // A categoria será restrita à administração.
        // Os canais públicos de denúncia serão configurados
        // individualmente em uma próxima etapa.
        allowRoles(managementRoles);
      }

      return permissions;
    }

    // 4. Apagar canais antigos e categorias
    // ATENÇÃO: esta etapa apaga mensagens e históricos.
    const existingChannels = [...guild.channels.cache.values()];

    const regularChannels = existingChannels.filter(
      channel => channel.type !== ChannelType.GuildCategory
    );

    const categories = existingChannels.filter(
      channel => channel.type === ChannelType.GuildCategory
    );

    for (const channel of regularChannels) {
      await channel.delete('Reconstrução do BH CITY');
      await sleep(400);
    }

    for (const category of categories) {
      await category.delete('Reconstrução do BH CITY');
      await sleep(400);
    }

    // 5. Criar categorias e canais
    for (const categoryConfig of config.categories) {
      const category = await guild.channels.create({
        name: categoryConfig.name,
        type: ChannelType.GuildCategory,
        permissionOverwrites: getCategoryPermissions(
          categoryConfig.name
        ),
        reason: 'Estrutura oficial do BH CITY'
      });

      await sleep(400);

      for (const channelName of categoryConfig.channels) {
        const isVoice =
          channelName.includes('🔊') ||
          channelName.includes('📡');

        const channel = await guild.channels.create({
          name: channelName,
          type: isVoice
            ? ChannelType.GuildVoice
            : ChannelType.GuildText,
          parent: category.id,
          permissionOverwrites: category.permissionOverwrites.cache.map(
            overwrite => ({
              id: overwrite.id,
              type: overwrite.type,
              allow: overwrite.allow.bitfield,
              deny: overwrite.deny.bitfield
            })
          ),
          reason: 'Estrutura oficial do BH CITY'
        });

        await sleep(400);
      }
    }

    await interaction.editReply(
      '✅ Estrutura básica do BH CITY criada com sucesso! Os cargos existentes foram preservados.'
    );

    console.log('🏙️ Reconstrução do BH CITY concluída.');

  } catch (error) {
    console.error('Erro na reconstrução:', error);

    await interaction.editReply(
      '❌ Erro durante a reconstrução. Consulte os logs do Railway.'
    );
  }
});

// 6. Registrar comandos e iniciar o bot
async function start() {
  const token = process.env.DISCORD_TOKEN;
  const clientId = process.env.CLIENT_ID;
  const guildId = process.env.GUILD_ID;

  if (!token || !clientId || !guildId) {
    throw new Error('Variáveis do Discord não configuradas no Railway.');
  }

  const rest = new REST({ version: '10' }).setToken(token);

  await rest.put(
    Routes.applicationGuildCommands(clientId, guildId),
    {
      body: commands.map(command => command.toJSON())
    }
  );

  console.log('✅ Comandos registrados.');

  await client.login(token);
}

start().catch(error => {
  console.error('Falha ao iniciar o BH CITY:', error);
  process.exit(1);
});
