
const {
  Client,
  GatewayIntentBits,
  SlashCommandBuilder,
  REST,
  Routes,
  PermissionFlagsBits,
  ChannelType,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');

const config = require('./config');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

let configuring = false;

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

function getRole(guild, roles, name) {
  return roles[name] || null;
}

async function createRoles(guild) {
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
    await sleep(250);
  }

  // Atualiza o cache de cargos.
  await guild.roles.fetch();

  for (const item of config.roles) {
    const role = guild.roles.cache.find(r => r.name === item.name);
    if (role) roles[item.name] = role;
  }

  // Atribui o cargo de dono ao proprietário do servidor.
  const owner = await guild.fetchOwner();
  const ownerRole = roles['👑 Dono do Jogo'];

  if (ownerRole && !owner.roles.cache.has(ownerRole.id)) {
    await owner.roles.add(ownerRole);
  }

  return roles;
}

function getRolesByPrefix(prefix, roles) {
  return config.roles
    .filter(item => item.name.startsWith(prefix))
    .map(item => roles[item.name])
    .filter(Boolean);
}

function buildPermissions(categoryName, roles, guild) {
  const everyone = guild.roles.everyone;

  const owner = roles['👑 Dono do Jogo'];
  const secretary = roles['🏛️ Secretário de Segurança Pública'];
  const admin = roles['⚙️ Administrador Geral'];
  const moderator = roles['🛡️ Moderador Geral'];

  const staff = [owner, admin, moderator].filter(Boolean);
  const management = [owner, secretary, admin, moderator].filter(Boolean);

  const overwrites = [
    {
      id: everyone.id,
      deny: [PermissionFlagsBits.ViewChannel]
    }
  ];

  for (const role of staff) {
    overwrites.push({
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

  const publicCategories = [
    'INFORMAÇÕES',
    'ENTRADA',
    'COMUNIDADE',
    'INFLUENCIADORES',
    'ATENDIMENTO'
  ];

  if (publicCategories.some(name => categoryName.includes(name))) {
    overwrites.push({
      id: everyone.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.ReadMessageHistory
      ]
    });
  }

  if (categoryName.includes('ADMINISTRAÇÃO')) {
    for (const role of management) {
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

  const corporations = [
    {
      category: 'POLÍCIA MILITAR',
      prefix: '🚔 PMMG |'
    },
    {
      category: 'RODOVIÁRIA',
      prefix: '🚨 PRF |'
    },
    {
      category: 'EXÉRCITO',
      prefix: '🪖 EB |'
    }
  ];

  for (const corporation of corporations) {
    if (categoryName.includes(corporation.category)) {
      const corporationRoles = getRolesByPrefix(
        corporation.prefix,
        roles
      );

      const secretaryRole = roles['🏛️ Secretário de Segurança Pública'];

      for (const role of [...corporationRoles, secretaryRole].filter(Boolean)) {
        overwrites.push({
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
  }

  // Corregedorias permanecem privadas nesta etapa.
  if (categoryName.includes('CORREGEDORIAS')) {
    for (const role of management) {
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

function getChannelPermissions(category, channelName, guild) {
  const permissions = category.permissionOverwrites.cache.map(overwrite => ({
    id: overwrite.id,
    allow: overwrite.allow.bitfield,
    deny: overwrite.deny.bitfield
  }));

  const publicChatChannels = [
    '💬・chat-geral',
    '📸・mídia',
    '🤝・parcerias',
    '📊・enquetes',
    '❓・ajuda'
  ];

  if (publicChatChannels.includes(channelName)) {
    const everyone = guild.roles.everyone;

    permissions.push({
      id: everyone.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.SendMessages
      ]
    });
  }

  return permissions;
}

async function rebuildServer(guild) {
  console.log('🏗️ Iniciando reconstrução do BH CITY.');

  // 1. Criar os cargos e atribuir o cargo de dono.
  const roles = await createRoles(guild);

  // 2. Buscar os canais existentes.
  await guild.channels.fetch();

  const existingChannels = [...guild.channels.cache.values()];

  // 3. Apagar todos os canais e categorias.
  // Os cargos existentes são preservados.
  for (const channel of existingChannels) {
    if (channel.type !== ChannelType.GuildCategory) {
      await channel.delete('Reconstrução oficial do BH CITY');
      await sleep(300);
    }
  }

  for (const channel of existingChannels) {
    if (channel.type === ChannelType.GuildCategory) {
      await channel.delete('Reconstrução oficial do BH CITY');
      await sleep(300);
    }
  }

  // 4. Criar as categorias e seus canais.
  for (const categoryConfig of config.categories) {
    const category = await guild.channels.create({
      name: categoryConfig.name,
      type: ChannelType.GuildCategory,
      permissionOverwrites: buildPermissions(
        categoryConfig.name,
        roles,
        guild
      ),
      reason: 'Estrutura oficial do BH CITY'
    });

    await sleep(300);

    for (const channelName of categoryConfig.channels) {
      const isVoice = channelName.includes('🔊');

      await guild.channels.create({
        name: channelName,
        type: isVoice
          ? ChannelType.GuildVoice
          : ChannelType.GuildText,
        parent: category.id,
        permissionOverwrites: getChannelPermissions(
          category,
          channelName,
          guild
        ),
        reason: 'Estrutura oficial do BH CITY'
      });

      await sleep(300);
    }
  }

  console.log('✅ Reconstrução básica concluída.');
}

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === 'ping') {
    return interaction.reply({
      content: '🏙️ BH CITY está online!',
      ephemeral: true
    });
  }

  if (interaction.commandName !== 'configurar') return;

  if (!interaction.guild) {
    return interaction.reply({
      content: 'Este comando só pode ser usado dentro do servidor.',
      ephemeral: true
    });
  }

  if (interaction.guild.ownerId !== interaction.user.id) {
    return interaction.reply({
      content: '⛔ Somente o proprietário do servidor pode executar esta configuração.',
      ephemeral: true
    });
  }

  if (configuring) {
    return interaction.reply({
      content: '⏳ Já existe uma configuração em andamento.',
      ephemeral: true
    });
  }

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('bhcity_confirm_config')
      .setLabel('Confirmar reconstrução')
      .setStyle(ButtonStyle.Danger),

    new ButtonBuilder()
      .setCustomId('bhcity_cancel_config')
      .setLabel('Cancelar')
      .setStyle(ButtonStyle.Secondary)
  );

  await interaction.reply({
    content:
      '⚠️ **ATENÇÃO: RECONSTRUÇÃO DO BH CITY**\n\n' +
      'Esta operação apagará TODOS os canais e categorias atuais do servidor, incluindo mensagens e históricos.\n\n' +
      'Os cargos existentes serão preservados. Novos cargos e canais serão criados conforme a configuração.\n\n' +
      'Deseja realmente continuar?',
    components: [row],
    ephemeral: true
  });

  const message = await interaction.fetchReply();

  try {
    const confirmation = await message.awaitMessageComponent({
      time: 60000,
      filter: button =>
        button.user.id === interaction.user.id
    });

    if (confirmation.customId === 'bhcity_cancel_config') {
      return confirmation.update({
        content: '❎ Configuração cancelada. Nenhum canal foi apagado.',
        components: []
      });
    }

    if (confirmation.customId !== 'bhcity_confirm_config') return;

    if (configuring) {
      return confirmation.update({
        content: '⏳ Já existe uma configuração em andamento.',
        components: []
      });
    }

    configuring = true;

    await confirmation.update({
      content: '🏗️ Reconstrução iniciada. Aguarde a conclusão.',
      components: []
    });

    try {
      await rebuildServer(interaction.guild);

      await interaction.editReply({
        content:
          '✅ Estrutura básica do BH CITY criada.\n\n' +
          'Os cargos existentes foram preservados. Os sistemas de cadastro, tickets, denúncias e influenciadores ainda serão desenvolvidos nas próximas etapas.',
        components: []
      });
    } catch (error) {
      console.error('Erro na reconstrução:', error);

      await interaction.editReply({
        content:
          '❌ Ocorreu um erro durante a reconstrução. Consulte os logs do Railway. O servidor pode ter ficado parcialmente configurado.',
        components: []
      });
    } finally {
      configuring = false;
    }
  } catch {
    await interaction.editReply({
      content: '⌛ Tempo de confirmação expirado. Nenhuma alteração foi realizada.',
      components: []
    }).catch(() => {});
  }
});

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
