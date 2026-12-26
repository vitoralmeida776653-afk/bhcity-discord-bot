const {
  ChannelType,
  PermissionFlagsBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');
const {
  GLOBAL_ADMIN_ROLES,
  CORREGEDORIA_ROLES,
  INFLUENCER_ROLES,
  CORPORATIONS
} = require('../data/hierarchies');
const { getDb } = require('../database/db');
const { baseEmbed } = require('../utils/embeds');
const config = require('../config');

async function ensureRole(guild, roleDef) {
  let role = guild.roles.cache.find(r => r.name === roleDef.name);
  if (!role) {
    role = await guild.roles.create({
      name: roleDef.name,
      color: roleDef.color || config.colors.darkBlue,
      hoist: Boolean(roleDef.hoist),
      reason: 'Configuração automática BH CITY RP'
    });
  }
  return role;
}

async function ensureAllRoles(guild) {
  const created = {};
  for (const r of GLOBAL_ADMIN_ROLES) {
    created[r.name] = await ensureRole(guild, r);
  }
  for (const r of CORREGEDORIA_ROLES) {
    created[r.name] = await ensureRole(guild, r);
  }
  for (const r of INFLUENCER_ROLES) {
    created[r.name] = await ensureRole(guild, r);
  }
  for (const corp of Object.values(CORPORATIONS)) {
    created[corp.mainRole] = await ensureRole(guild, {
      name: corp.mainRole,
      color: corp.color,
      hoist: true
    });
    for (const rank of corp.ranks) {
      created[rank.name] = await ensureRole(guild, {
        name: rank.name,
        color: corp.color,
        hoist: false
      });
    }
    for (const unit of corp.units) {
      created[unit] = await ensureRole(guild, {
        name: unit,
        color: corp.color,
        hoist: false
      });
    }
  }
  return created;
}

async function ensureCategory(guild, name, permissionOverwrites = []) {
  let cat = guild.channels.cache.find(c => c.type === ChannelType.GuildCategory && c.name === name);
  if (!cat) {
    cat = await guild.channels.create({
      name,
      type: ChannelType.GuildCategory,
      permissionOverwrites
    });
  }
  return cat;
}

async function ensureTextChannel(guild, name, parentId, permissionOverwrites = null) {
  let ch = guild.channels.cache.find(c => c.type === ChannelType.GuildText && c.name === name);
  if (!ch) {
    const options = {
      name,
      type: ChannelType.GuildText,
      parent: parentId
    };
    if (permissionOverwrites) options.permissionOverwrites = permissionOverwrites;
    ch = await guild.channels.create(options);
  }
  return ch;
}

async function upsertPanel(channel, panelKey, embed, components) {
  const db = await getDb();
  const existing = await db.get(`SELECT * FROM panels WHERE panel_key = ?`, [panelKey]);

  if (existing && existing.channel_id === channel.id) {
    try {
      const msg = await channel.messages.fetch(existing.message_id);
      if (msg) {
        await msg.edit({ embeds: [embed], components });
        return msg;
      }
    } catch (_) {
      // Mensagem apagada manualmente; recriar abaixo
    }
  }

  const sent = await channel.send({ embeds: [embed], components });
  await db.run(
    `INSERT INTO panels (panel_key, channel_id, message_id, updated_at)
     VALUES (?, ?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(panel_key) DO UPDATE SET
       channel_id = excluded.channel_id,
       message_id = excluded.message_id,
       updated_at = CURRENT_TIMESTAMP`,
    [panelKey, channel.id, sent.id]
  );
  return sent;
}

async function runFullSetup(guild) {
  await guild.roles.fetch();
  await guild.channels.fetch();

  const roles = await ensureAllRoles(guild);
  const everyoneId = guild.roles.everyone.id;
  const unverifiedRole = roles['🔒 Não Verificado'];
  const citizenRole = roles['👤 Cidadão'];
  const adminRoles = [
    roles['👑 Dono do Jogo'],
    roles['🏛️ Secretário de Segurança Pública'],
    roles['⚙️ Administrador Geral'],
    roles['🛡️ Moderador Geral']
  ].filter(Boolean);
  const corregedoriaRoles = [
    roles['⚖️ Corregedor-Geral'],
    roles['🏛️ Corregedor-Adjunto'],
    roles['🔎 Corregedor'],
    roles['📋 Auxiliar da Corregedoria']
  ].filter(Boolean);

  const entryOverwrites = [
    { id: everyoneId, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory], deny: [PermissionFlagsBits.SendMessages] },
    ...adminRoles.map(r => ({ id: r.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageMessages] }))
  ];

  const citizenOnlyOverwrites = [
    { id: everyoneId, deny: [PermissionFlagsBits.ViewChannel] },
    ...(unverifiedRole ? [{ id: unverifiedRole.id, deny: [PermissionFlagsBits.ViewChannel] }] : []),
    ...(citizenRole ? [{ id: citizenRole.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory] }] : []),
    ...adminRoles.map(r => ({ id: r.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels] }))
  ];

  const adminOnlyOverwrites = [
    { id: everyoneId, deny: [PermissionFlagsBits.ViewChannel] },
    ...adminRoles.map(r => ({ id: r.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] }))
  ];

  const corregedoriaOnlyOverwrites = [
    { id: everyoneId, deny: [PermissionFlagsBits.ViewChannel] },
    ...adminRoles.map(r => ({ id: r.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] })),
    ...corregedoriaRoles.map(r => ({ id: r.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] }))
  ];

  // Categorias e canais
  const structure = [
    {
      cat: '👋 CENTRAL DE ENTRADA',
      overwrites: entryOverwrites,
      channels: ['👋・boas-vindas', '📝・iniciar-cadastro', '📋・acompanhar-cadastro', '❓・ajuda']
    },
    {
      cat: '📌 CENTRAL DE INFORMAÇÕES',
      overwrites: citizenOnlyOverwrites,
      channels: ['📢・avisos', '📜・regras', '🌆・sobre-bh-city', '📅・novidades']
    },
    {
      cat: '💬 COMUNIDADE',
      overwrites: citizenOnlyOverwrites,
      channels: ['💬・chat-geral', '📸・mídia', '🤝・parcerias', '📊・enquetes', '🎮・informações-do-jogo']
    },
    {
      cat: '🎫 ATENDIMENTO',
      overwrites: citizenOnlyOverwrites,
      channels: ['🎟️・abrir-atendimento']
    },
    {
      cat: '🔒・tickets-privados',
      overwrites: adminOnlyOverwrites,
      channels: []
    },
    {
      cat: '⚖️ CENTRAL DA CORREGEDORIA',
      overwrites: citizenOnlyOverwrites,
      channels: [
        { name: '⚖️・menu-corregedoria', ow: citizenOnlyOverwrites },
        { name: '📨・registrar-denúncia', ow: citizenOnlyOverwrites },
        { name: '⚖️・denúncias', ow: citizenOnlyOverwrites },
        { name: '📂・denúncias-recebidas', ow: corregedoriaOnlyOverwrites },
        { name: '🔍・denúncias-em-análise', ow: corregedoriaOnlyOverwrites },
        { name: '✅・denúncias-concluídas', ow: corregedoriaOnlyOverwrites },
        { name: '📋・histórico-de-denúncias', ow: corregedoriaOnlyOverwrites },
        { name: '📚・histórico-corregedoria', ow: corregedoriaOnlyOverwrites }
      ]
    },
    {
      cat: '🏛️ CENTRAL DE CORPORAÇÕES',
      overwrites: citizenOnlyOverwrites,
      channels: [
        '🏛️・menu-corporacoes',
        '🚔・pmmg',
        '🚓・prf',
        '🪖・exército-brasileiro',
        '🕵️・pcmg',
        '🚒・cbmmg',
        '🚔・ingresso-pmmg',
        '🚓・ingresso-prf',
        '🪖・ingresso-exercito',
        '🕵️・ingresso-pcmg',
        '🚒・ingresso-cbmmg',
        { name: '📋・solicitações-corporacoes', ow: adminOnlyOverwrites }
      ]
    },
    {
      cat: '⭐ CENTRAL DE INFLUENCIADORES',
      overwrites: citizenOnlyOverwrites,
      channels: [
        '📣・anúncios-influencers',
        '⭐・seja-influencer',
        '📝・candidatura-influencer',
        '📊・painel-influencer',
        '📈・ranking-de-indicações',
        '🏆・destaques',
        '🏆・influenciadores-destaque',
        '🎟️・códigos-de-divulgação'
      ]
    },
    {
      cat: '🔐 ADMINISTRAÇÃO',
      overwrites: adminOnlyOverwrites,
      channels: [
        '📊・painel-administrativo',
        '📋・cadastros',
        '📂・solicitações-de-cargos',
        '📚・logs-bot',
        '📈・relatórios'
      ]
    }
  ];

  const channelsMap = {};
  for (const group of structure) {
    const cat = await ensureCategory(guild, group.cat, group.overwrites);
    for (const chDef of group.channels) {
      if (typeof chDef === 'string') {
        channelsMap[chDef] = await ensureTextChannel(guild, chDef, cat.id, group.overwrites);
      } else {
        channelsMap[chDef.name] = await ensureTextChannel(guild, chDef.name, cat.id, chDef.ow);
      }
    }
  }

  // Publicar painéis
  if (channelsMap['📝・iniciar-cadastro']) {
    const embed = baseEmbed(
      '📋 CADASTRO OBRIGATÓRIO — BH CITY RP',
      `Seja bem-vindo ao **BH CITY RP**! Para acessar nossa comunidade, participar do roleplay e visualizar os canais do servidor, você precisa concluir seu cadastro.

Clique no botão abaixo para preencher seus dados de personagem.`
    );
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('btn_start_cadastro')
        .setLabel('INICIAR MEU CADASTRO')
        .setEmoji('📝')
        .setStyle(ButtonStyle.Primary)
    );
    await upsertPanel(channelsMap['📝・iniciar-cadastro'], 'panel_cadastro', embed, [row]);
  }

  if (channelsMap['🎟️・abrir-atendimento']) {
    const embed = baseEmbed(
      '🎫 CENTRAL DE ATENDIMENTO — BH CITY RP',
      'Precisa de ajuda? Escolha abaixo o tipo de atendimento que deseja abrir.\nUm canal privado será criado exclusivamente para você e nossa equipe.'
    );
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('btn_ticket_suporte').setLabel('SUPORTE GERAL').setEmoji('🎫').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('btn_ticket_duvidas').setLabel('DÚVIDAS').setEmoji('❓').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('btn_ticket_denuncia').setLabel('DENÚNCIAS').setEmoji('⚖️').setStyle(ButtonStyle.Danger)
    );
    await upsertPanel(channelsMap['🎟️・abrir-atendimento'], 'panel_tickets', embed, [row]);
  }

  if (channelsMap['🏛️・menu-corporacoes']) {
    const embed = baseEmbed(
      '🏛️ CENTRAL DE CORPORAÇÕES — BH CITY RP',
      'Selecione a instituição na qual deseja ingressar.\n\n**Aviso:** As hierarquias são independentes dentro do roleplay e não representam autoridade real nas instituições.'
    );
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('btn_corp_PMMG').setLabel('PMMG').setEmoji('🚔').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('btn_corp_PRF').setLabel('PRF').setEmoji('🚓').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('btn_corp_EB').setLabel('Exército').setEmoji('🪖').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('btn_corp_PCMG').setLabel('PCMG').setEmoji('🕵️').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('btn_corp_CBMMG').setLabel('CBMMG').setEmoji('🚒').setStyle(ButtonStyle.Danger)
    );
    await upsertPanel(channelsMap['🏛️・menu-corporacoes'], 'panel_corporacoes', embed, [row]);
  }

  if (channelsMap['⚖️・menu-corregedoria']) {
    const embed = baseEmbed(
      '⚖️ CENTRAL DA CORREGEDORIA — BH CITY RP',
      'Canal oficial para registro de denúncias, acompanhamento e consulta de protocolos.\nTodas as denúncias são sigilosas e acessíveis apenas à Corregedoria.'
    );
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('btn_corr_denunciar').setLabel('DENUNCIAR UM MEMBRO').setEmoji('⚖️').setStyle(ButtonStyle.Danger),
      new ButtonBuilder().setCustomId('btn_corr_acompanhar').setLabel('ACOMPANHAR DENÚNCIA').setEmoji('📨').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('btn_corr_protocolo').setLabel('CONSULTAR PROTOCOLO').setEmoji('📋').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('btn_ticket_denuncia').setLabel('FALAR COM A CORREGEDORIA').setEmoji('🛡️').setStyle(ButtonStyle.Success)
    );
    await upsertPanel(channelsMap['⚖️・menu-corregedoria'], 'panel_corregedoria', embed, [row]);
  }

  if (channelsMap['⭐・seja-influencer']) {
    const embed = baseEmbed(
      '⭐ TORNE-SE UM INFLUENCIADOR BH CITY',
      'Faça parte da equipe oficial de divulgação do **BH CITY RP**. Divulgue o servidor, participe de campanhas, conquiste reconhecimento e acompanhe seus resultados.'
    );
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('btn_inf_apply').setLabel('QUERO SER INFLUENCIADOR').setEmoji('⭐').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('btn_inf_req').setLabel('REQUISITOS').setEmoji('📋').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('btn_ticket_duvidas').setLabel('DÚVIDAS').setEmoji('❓').setStyle(ButtonStyle.Success)
    );
    await upsertPanel(channelsMap['⭐・seja-influencer'], 'panel_seja_influencer', embed, [row]);
  }

  if (channelsMap['📊・painel-influencer']) {
    const embed = baseEmbed(
      '📊 PAINEL DO INFLUENCIADOR — BH CITY RP',
      'Acompanhe seus resultados, código individual de divulgação, indicações verificadas e posição no ranking oficial.'
    );
    const row1 = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('btn_inf_stats').setLabel('MEUS RESULTADOS').setEmoji('📊').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('btn_inf_code').setLabel('MEU CÓDIGO').setEmoji('🎟️').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('btn_inf_refs').setLabel('MINHAS INDICAÇÕES').setEmoji('📈').setStyle(ButtonStyle.Secondary)
    );
    const row2 = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('btn_inf_ranking').setLabel('RANKING').setEmoji('🏆').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('btn_ticket_suporte').setLabel('SUPORTE AO INFLUENCIADOR').setEmoji('📩').setStyle(ButtonStyle.Secondary)
    );
    await upsertPanel(channelsMap['📊・painel-influencer'], 'panel_influencer_dashboard', embed, [row1, row2]);
  }

  return { rolesCount: Object.keys(roles).length, channelsCount: Object.keys(channelsMap).length };
}

module.exports = { runFullSetup, upsertPanel };
