const {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  PermissionFlagsBits
} = require('discord.js');
const { getDb } = require('../database/db');
const { CORPORATIONS } = require('../data/hierarchies');
const { baseEmbed, successEmbed, errorEmbed, infoEmbed, generateProtocol } = require('../utils/embeds');
const { isGlobalAdmin, isCorregedoria, canManageCorporationMember, logEvent } = require('../utils/auth');
const { runFullSetup } = require('../services/setupService');

async function handleButton(interaction) {
  const { customId, guild, user, member } = interaction;
  const db = await getDb();

  // RESET TOTAL DO SERVIDOR (CONFIRMAÇÃO)
  if (customId === 'btn_reset_confirm_yes' || customId === 'btn_reset_confirm_rebuild') {
    if (interaction.user.id !== interaction.guild.ownerId) {
      return interaction.reply({ content: '❌ Apenas o **Dono do Servidor** pode confirmar o reset total.', ephemeral: true });
    }
    const rebuild = customId === 'btn_reset_confirm_rebuild';
    await interaction.reply({ content: '⏳ Iniciando exclusão total de canais, categorias e cargos... Aguarde.', ephemeral: true });

    const g = interaction.guild;
    await g.channels.fetch();
    await g.roles.fetch();

    // Criar canal temporário para manter o processo visível
    const tempChannel = await g.channels.create({
      name: '🔄・resetando-servidor',
      type: ChannelType.GuildText
    }).catch(() => null);

    if (tempChannel) {
      await tempChannel.send('🧹 **Excluindo todos os canais e categorias...**').catch(() => {});
    }

    // 1. Excluir todos os canais e categorias (exceto o temporário)
    for (const [, ch] of g.channels.cache) {
      if (tempChannel && ch.id === tempChannel.id) continue;
      await ch.delete('Reset total solicitado pelo Dono').catch(() => {});
    }

    // 2. Excluir todos os cargos deletáveis (exceto @everyone, gerenciados/bots e acima do bot)
    const botHighestPos = g.members.me?.roles.highest.position ?? 0;
    for (const [, role] of g.roles.cache) {
      if (role.id === g.id) continue; // @everyone
      if (role.managed) continue; // bots / boosts / integrações
      if (role.position >= botHighestPos) continue; // acima do bot
      await role.delete('Reset total solicitado pelo Dono').catch(() => {});
    }

    // 3. Limpar registros de painéis do banco de dados
    await db.run(`DELETE FROM panels`).catch(() => {});

    if (rebuild) {
      if (tempChannel) {
        await tempChannel.send('🏗️ **Reconstruindo a estrutura completa do BH CITY RP...**').catch(() => {});
      }
      await runFullSetup(g);
      if (tempChannel) {
        await tempChannel.send('✅ **Reset e reconstrução concluídos com sucesso!** Este canal será removido em 10 segundos.').catch(() => {});
        setTimeout(() => tempChannel.delete().catch(() => {}), 10000);
      }
    } else if (tempChannel) {
      await tempChannel.send('✅ **Servidor completamente limpo!** Todos os canais, categorias e cargos removíveis foram excluídos. Use `/configurar` quando quiser recriar a estrutura.').catch(() => {});
    }
    return;
  }

  if (customId === 'btn_reset_confirm_cancel') {
    return interaction.update({ content: '✅ Operação de reset cancelada. Nada foi excluído.', embeds: [], components: [] });
  }

  // 1. CADASTRO
  if (customId === 'btn_start_cadastro') {
    const existing = await db.get(`SELECT * FROM registrations WHERE user_id = ?`, [user.id]);
    const modal = new ModalBuilder()
      .setCustomId('modal_cadastro')
      .setTitle(existing ? 'Atualizar Cadastro — BH CITY RP' : 'Cadastro — BH CITY RP');

    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('char_name').setLabel('Nome do personagem').setStyle(TextInputStyle.Short).setRequired(true).setValue(existing?.character_name || '')
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('char_age').setLabel('Idade do personagem').setStyle(TextInputStyle.Short).setRequired(true).setValue(existing?.character_age || '')
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('roblox_user').setLabel('Nome de usuário no Roblox').setStyle(TextInputStyle.Short).setRequired(true).setValue(existing?.roblox_username || '')
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('rp_exp').setLabel('Experiência em roleplay').setStyle(TextInputStyle.Short).setRequired(true).setValue(existing?.rp_experience || '')
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('char_bio').setLabel('Apresentação do personagem').setStyle(TextInputStyle.Paragraph).setRequired(true).setValue(existing?.character_bio || '')
      )
    );
    return interaction.showModal(modal);
  }

  // 2. TICKETS
  if (['btn_ticket_suporte', 'btn_ticket_duvidas', 'btn_ticket_denuncia'].includes(customId)) {
    await interaction.deferReply({ ephemeral: true });
    const typeMap = {
      btn_ticket_suporte: 'SUPORTE',
      btn_ticket_duvidas: 'DUVIDAS',
      btn_ticket_denuncia: 'DENUNCIAS'
    };
    const ticketType = typeMap[customId];

    const openTicket = await db.get(
      `SELECT * FROM tickets WHERE user_id = ? AND ticket_type = ? AND status = 'OPEN'`,
      [user.id, ticketType]
    );
    if (openTicket) {
      return interaction.editReply({
        embeds: [errorEmbed('Ticket já aberto', `Você já possui um ticket de **${ticketType}** aberto: <#${openTicket.channel_id}>.`)]
      });
    }

    const parent = guild.channels.cache.find(c => c.type === ChannelType.GuildCategory && c.name === '🔒・tickets-privados');
    const adminRoles = guild.roles.cache.filter(r =>
      ['👑 Dono do Jogo', '🏛️ Secretário de Segurança Pública', '⚙️ Administrador Geral', '🛡️ Moderador Geral'].includes(r.name)
    );

    const overwrites = [
      { id: guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
      { id: user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles] },
      ...adminRoles.map(r => ({ id: r.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageMessages] }))
    ];

    const chName = `ticket-${ticketType.toLowerCase()}-${user.username.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12) || user.id.slice(-4)}`;
    const ticketChannel = await guild.channels.create({
      name: chName,
      type: ChannelType.GuildText,
      parent: parent?.id || null,
      permissionOverwrites: overwrites
    });

    await db.run(
      `INSERT INTO tickets (channel_id, user_id, ticket_type) VALUES (?, ?, ?)`,
      [ticketChannel.id, user.id, ticketType]
    );

    const embed = baseEmbed(
      `🎫 ATENDIMENTO — ${ticketType}`,
      `Olá ${user}, seja bem-vindo ao seu atendimento privado!

Descreva detalhadamente sua solicitação. Nossa equipe responderá em breve.`
    );
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('btn_ticket_close').setLabel('FECHAR TICKET').setEmoji('🔒').setStyle(ButtonStyle.Danger)
    );
    await ticketChannel.send({ content: `${user}`, embeds: [embed], components: [row] });
    await logEvent(guild, 'TICKET_ABERTO', user.id, null, `Ticket ${ticketType} criado: ${ticketChannel.name} (${ticketChannel.id})`);

    return interaction.editReply({
      embeds: [successEmbed('Ticket criado', `Seu atendimento foi aberto em ${ticketChannel}.`)]
    });
  }

  if (customId === 'btn_ticket_close') {
    await interaction.deferReply({ ephemeral: true });
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('btn_ticket_close_confirm').setLabel('CONFIRMAR FECHAMENTO').setEmoji('✅').setStyle(ButtonStyle.Danger)
    );
    return interaction.editReply({
      embeds: [infoEmbed('Confirmar fechamento', 'Clique abaixo para confirmar o fechamento e salvar o transcript.')],
      components: [row]
    });
  }

  if (customId === 'btn_ticket_close_confirm') {
    await interaction.deferReply({ ephemeral: true });
    const ticket = await db.get(`SELECT * FROM tickets WHERE channel_id = ? AND status = 'OPEN'`, [interaction.channel.id]);
    if (!ticket) {
      return interaction.editReply({ embeds: [errorEmbed('Erro', 'Este canal não é um ticket aberto.')] });
    }

    const msgs = await interaction.channel.messages.fetch({ limit: 50 });
    const transcript = [...msgs.values()]
      .reverse()
      .map(m => `[${m.createdAt.toISOString()}] ${m.author.tag}: ${m.content || '[Embed/Anexo]'}`)
      .join('\n')
      .slice(0, 3500);

    await db.run(
      `UPDATE tickets SET status = 'CLOSED', closed_by = ?, closed_at = CURRENT_TIMESTAMP, transcript = ? WHERE channel_id = ?`,
      [user.id, transcript, interaction.channel.id]
    );

    await logEvent(
      guild,
      'TICKET_FECHADO',
      user.id,
      ticket.user_id,
      `Ticket **${ticket.ticket_type}** fechado por <@${user.id}>.
**Transcript resumido:**
\`\`\`
${transcript.slice(0, 1200)}
\`\`\``
    );

    await interaction.editReply({ embeds: [successEmbed('Ticket encerrado', 'Transcript salvo nos logs. Este canal será excluído em 5 segundos.')] });
    setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
    return;
  }

  // 3. CORPORAÇÕES - SOLICITAR INGRESSO
  if (customId.startsWith('btn_corp_')) {
    const corpId = customId.replace('btn_corp_', '');
    const corp = CORPORATIONS[corpId];
    if (!corp) return interaction.reply({ content: 'Corporação inválida.', ephemeral: true });

    const modal = new ModalBuilder()
      .setCustomId(`modal_corp_${corpId}`)
      .setTitle(`Ingresso — ${corp.id}`);

    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('char_name').setLabel('Nome do personagem').setStyle(TextInputStyle.Short).setRequired(true)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('roblox_user').setLabel('Nome de usuário no Roblox').setStyle(TextInputStyle.Short).setRequired(true)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('desired_rank').setLabel('Cargo ou patente pretendida').setStyle(TextInputStyle.Short).setRequired(true)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('reason').setLabel('Motivo da solicitação').setStyle(TextInputStyle.Paragraph).setRequired(true)
      )
    );
    return interaction.showModal(modal);
  }

  // Aprovar / Recusar solicitação de corporação
  if (customId.startsWith('btn_req_approve_') || customId.startsWith('btn_req_reject_')) {
    const isApprove = customId.startsWith('btn_req_approve_');
    const protocol = customId.replace(isApprove ? 'btn_req_approve_' : 'btn_req_reject_', '');

    const req = await db.get(`SELECT * FROM corp_requests WHERE protocol = ?`, [protocol]);
    if (!req) return interaction.reply({ content: 'Solicitação não encontrada.', ephemeral: true });
    if (req.status !== 'PENDING') return interaction.reply({ content: `Esta solicitação já está **${req.status}**.`, ephemeral: true });

    const auth = await canManageCorporationMember(member, req.corporation);
    if (!auth.allowed) {
      return interaction.reply({ content: `❌ ${auth.reason}`, ephemeral: true });
    }

    if (!isApprove) {
      const modal = new ModalBuilder()
        .setCustomId(`modal_req_reject_${protocol}`)
        .setTitle(`Recusar ${protocol}`);
      modal.addComponents(
        new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId('reject_reason').setLabel('Justificativa da recusa').setStyle(TextInputStyle.Paragraph).setRequired(true)
        )
      );
      return interaction.showModal(modal);
    }

    await interaction.deferReply({ ephemeral: true });
    const corp = CORPORATIONS[req.corporation];
    const targetMember = await guild.members.fetch(req.user_id).catch(() => null);
    const defaultRank = corp.ranks[corp.ranks.length - 1];

    if (targetMember) {
      const mainRole = guild.roles.cache.find(r => r.name === corp.mainRole);
      const rankRole = guild.roles.cache.find(r => r.name === defaultRank.name);
      if (mainRole) await targetMember.roles.add(mainRole).catch(() => {});
      if (rankRole) await targetMember.roles.add(rankRole).catch(() => {});
      targetMember.send({
        embeds: [successEmbed('Solicitação Aprovada!', `Sua solicitação (${protocol}) para ingressar na **${corp.name}** foi **aprovada**!
Patente inicial: **${defaultRank.name}**`)]
      }).catch(() => {});
    }

    await db.run(
      `UPDATE corp_requests SET status = 'APPROVED', reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP WHERE protocol = ?`,
      [user.id, protocol]
    );
    await db.run(
      `INSERT INTO corp_members (user_id, corporation, rank_name, rank_level)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id, corporation) DO UPDATE SET rank_name = excluded.rank_name, rank_level = excluded.rank_level, updated_at = CURRENT_TIMESTAMP`,
      [req.user_id, req.corporation, defaultRank.name, defaultRank.level]
    );
    await db.run(
      `INSERT INTO corp_history (user_id, corporation, action, previous_rank, new_rank, reason, executed_by)
       VALUES (?, ?, 'INGRESSO_APROVADO', NULL, ?, ?, ?)`,
      [req.user_id, req.corporation, defaultRank.name, `Protocolo ${protocol}`, user.id]
    );

    await interaction.message.edit({ components: [] }).catch(() => {});
    await logEvent(guild, 'SOLICITACAO_APROVADA', user.id, req.user_id, `Protocolo ${protocol} (${req.corporation}) aprovado.`);
    return interaction.editReply({ embeds: [successEmbed('Aprovada', `Solicitação **${protocol}** aprovada com sucesso.`)] });
  }

  // 4. CORREGEDORIA
  if (customId === 'btn_corr_denunciar') {
    const modal = new ModalBuilder()
      .setCustomId('modal_denuncia')
      .setTitle('Registrar Denúncia — Corregedoria');

    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('accused_name').setLabel('Nome do denunciado').setStyle(TextInputStyle.Short).setRequired(true)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('accused_corp').setLabel('Corporação e patente (se conhecida)').setStyle(TextInputStyle.Short).setRequired(false)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('occurrence_date').setLabel('Data aproximada da ocorrência').setStyle(TextInputStyle.Short).setRequired(false)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('description').setLabel('Descrição detalhada e motivo').setStyle(TextInputStyle.Paragraph).setRequired(true)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('evidence').setLabel('Evidências ou links').setStyle(TextInputStyle.Paragraph).setRequired(false)
      )
    );
    return interaction.showModal(modal);
  }

  if (customId === 'btn_corr_acompanhar' || customId === 'btn_corr_protocolo') {
    const modal = new ModalBuilder()
      .setCustomId('modal_corr_consultar')
      .setTitle('Consultar Protocolo');
    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('protocol').setLabel('Digite o número do protocolo').setStyle(TextInputStyle.Short).setRequired(true)
      )
    );
    return interaction.showModal(modal);
  }

  if (customId.startsWith('btn_rep_analyze_') || customId.startsWith('btn_rep_close_')) {
    if (!isCorregedoria(member)) {
      return interaction.reply({ content: '❌ Apenas a Corregedoria autorizada pode gerenciar denúncias.', ephemeral: true });
    }
    const isAnalyze = customId.startsWith('btn_rep_analyze_');
    const protocol = customId.replace(isAnalyze ? 'btn_rep_analyze_' : 'btn_rep_close_', '');
    const newStatus = isAnalyze ? 'EM_ANALISE' : 'CONCLUIDA';

    await db.run(
      `UPDATE reports SET status = ?, assigned_to = ?, updated_at = CURRENT_TIMESTAMP WHERE protocol = ?`,
      [newStatus, user.id, protocol]
    );
    await logEvent(guild, 'CORREGEDORIA_STATUS', user.id, null, `Protocolo ${protocol} marcado como **${newStatus}**.`);
    return interaction.reply({ content: `✅ Denúncia **${protocol}** atualizada para **${newStatus}** por ${user}.`, ephemeral: true });
  }

  // 5. INFLUENCIADORES
  if (customId === 'btn_inf_req') {
    return interaction.reply({
      embeds: [infoEmbed('📋 Requisitos — Influenciador BH CITY', '• Produzir conteúdo relacionado a RP / Roblox / GTA.\n• Respeitar as regras da comunidade.\n• Preencher o formulário oficial com links verificáveis.\n• Não utilizar métodos falsos de indicação.')],
      ephemeral: true
    });
  }

  if (customId === 'btn_inf_apply') {
    const modal = new ModalBuilder()
      .setCustomId('modal_influencer')
      .setTitle('Candidatura — Influenciador BH CITY');

    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('inf_name').setLabel('Seu nome').setStyle(TextInputStyle.Short).setRequired(true)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('inf_roblox').setLabel('Usuário do Roblox').setStyle(TextInputStyle.Short).setRequired(true)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('inf_platform').setLabel('Plataforma e link do perfil').setStyle(TextInputStyle.Short).setRequired(true)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('inf_followers').setLabel('Seguidores aproximados e tipo de conteúdo').setStyle(TextInputStyle.Short).setRequired(true)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('inf_reason').setLabel('Motivo da candidatura').setStyle(TextInputStyle.Paragraph).setRequired(true)
      )
    );
    return interaction.showModal(modal);
  }

  if (customId.startsWith('btn_inf_approve_') || customId.startsWith('btn_inf_reject_')) {
    if (!isGlobalAdmin(member)) {
      return interaction.reply({ content: '❌ Apenas administradores podem decidir candidaturas de influenciadores.', ephemeral: true });
    }
    const isApprove = customId.startsWith('btn_inf_approve_');
    const targetId = customId.replace(isApprove ? 'btn_inf_approve_' : 'btn_inf_reject_', '');
    const inf = await db.get(`SELECT * FROM influencers WHERE user_id = ?`, [targetId]);
    if (!inf) return interaction.reply({ content: 'Candidatura não encontrada.', ephemeral: true });

    if (isApprove) {
      const code = `BH-${inf.name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 5)}${Math.floor(100 + Math.random() * 900)}`;
      await db.run(
        `UPDATE influencers SET status = 'APPROVED', ref_code = ?, joined_at = CURRENT_TIMESTAMP WHERE user_id = ?`,
        [code, targetId]
      );
      const targetMember = await guild.members.fetch(targetId).catch(() => null);
      if (targetMember) {
        const role = guild.roles.cache.find(r => r.name === '⭐ Influenciador Oficial') || guild.roles.cache.find(r => r.name === '⭐ Influenciador');
        if (role) await targetMember.roles.add(role).catch(() => {});
        targetMember.send({ embeds: [successEmbed('Candidatura Aprovada!', `Parabéns! Você agora é um **Influenciador Oficial BH CITY**.
Seu código exclusivo: \`${code}\``)] }).catch(() => {});
      }
      await interaction.message.edit({ components: [] }).catch(() => {});
      return interaction.reply({ content: `✅ Influenciador aprovado! Código gerado: \`${code}\``, ephemeral: true });
    } else {
      await db.run(`UPDATE influencers SET status = 'REJECTED' WHERE user_id = ?`, [targetId]);
      await interaction.message.edit({ components: [] }).catch(() => {});
      return interaction.reply({ content: '❌ Candidatura recusada.', ephemeral: true });
    }
  }

  if (['btn_inf_stats', 'btn_inf_code', 'btn_inf_refs', 'btn_inf_ranking'].includes(customId)) {
    if (customId === 'btn_inf_ranking') {
      const top = await db.all(`SELECT user_id, ref_code, referrals_count FROM influencers WHERE status = 'APPROVED' ORDER BY referrals_count DESC LIMIT 10`);
      const desc = top.length
        ? top.map((r, i) => `**${i + 1}º** <@${r.user_id}> — \`${r.ref_code}\` (**${r.referrals_count}** indicações verificadas)`).join('\n')
        : 'Nenhum influenciador aprovado ainda.';
      return interaction.reply({ embeds: [baseEmbed('🏆 Ranking de Influenciadores', desc)], ephemeral: true });
    }

    const inf = await db.get(`SELECT * FROM influencers WHERE user_id = ?`, [user.id]);
    if (!inf || inf.status !== 'APPROVED') {
      return interaction.reply({ content: '❌ Você não possui um cadastro ativo de influenciador aprovado.', ephemeral: true });
    }
    if (customId === 'btn_inf_code') {
      return interaction.reply({ embeds: [infoEmbed('🎟️ Seu Código de Divulgação', `Seu código individual é: \`${inf.ref_code}\``)], ephemeral: true });
    }
    return interaction.reply({
      embeds: [infoEmbed('📊 Seus Resultados', `Código: \`${inf.ref_code}\`
Indicações verificadas: **${inf.referrals_count}**
Status: **${inf.status}**`)],
      ephemeral: true
    });
  }
}

async function handleModal(interaction) {
  const { customId, guild, user, member } = interaction;
  const db = await getDb();

  // CADASTRO
  if (customId === 'modal_cadastro') {
    await interaction.deferReply({ ephemeral: true });
    const charName = interaction.fields.getTextInputValue('char_name').trim();
    const charAge = interaction.fields.getTextInputValue('char_age').trim();
    const robloxUser = interaction.fields.getTextInputValue('roblox_user').trim();
    const rpExp = interaction.fields.getTextInputValue('rp_exp').trim();
    const charBio = interaction.fields.getTextInputValue('char_bio').trim();

    await db.run(
      `INSERT INTO registrations (user_id, character_name, character_age, roblox_username, rp_experience, character_bio, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(user_id) DO UPDATE SET
         character_name = excluded.character_name,
         character_age = excluded.character_age,
         roblox_username = excluded.roblox_username,
         rp_experience = excluded.rp_experience,
         character_bio = excluded.character_bio,
         updated_at = CURRENT_TIMESTAMP`,
      [user.id, charName, charAge, robloxUser, rpExp, charBio]
    );

    const citizenRole = guild.roles.cache.find(r => r.name === '👤 Cidadão');
    const unverifiedRole = guild.roles.cache.find(r => r.name === '🔒 Não Verificado');
    if (citizenRole) await member.roles.add(citizenRole).catch(() => {});
    if (unverifiedRole) await member.roles.remove(unverifiedRole).catch(() => {});

    const adminCadChannel = guild.channels.cache.find(c => c.name === '📋・cadastros');
    if (adminCadChannel) {
      await adminCadChannel.send({
        embeds: [baseEmbed('📋 Novo Cadastro / Atualização', `**Usuário:** ${user} (\`${user.id}\`)
**Personagem:** ${charName} (${charAge} anos)
**Roblox:** ${robloxUser}
**Experiência:** ${rpExp}
**Apresentação:** ${charBio}`)]
      }).catch(() => {});
    }

    await logEvent(guild, 'CADASTRO_CONCLUIDO', user.id, user.id, `Personagem: **${charName}** | Roblox: **${robloxUser}**`);
    user.send({ embeds: [successEmbed('Cadastro Concluído — BH CITY RP', `Bem-vindo, **${charName}**! Seu acesso aos canais da comunidade foi liberado.`)] }).catch(() => {});

    return interaction.editReply({
      embeds: [successEmbed('Cadastro concluído!', `Seus dados foram salvos e o cargo **👤 Cidadão** foi liberado automaticamente.`)]
    });
  }

  // CORPORAÇÃO - ENVIO
  if (customId.startsWith('modal_corp_')) {
    await interaction.deferReply({ ephemeral: true });
    const corpId = customId.replace('modal_corp_', '');
    const corp = CORPORATIONS[corpId];
    const charName = interaction.fields.getTextInputValue('char_name').trim();
    const robloxUser = interaction.fields.getTextInputValue('roblox_user').trim();
    const desiredRank = interaction.fields.getTextInputValue('desired_rank').trim();
    const reason = interaction.fields.getTextInputValue('reason').trim();
    const protocol = generateProtocol(corpId);

    await db.run(
      `INSERT INTO corp_requests (protocol, user_id, character_name, roblox_username, corporation, desired_rank, reason)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [protocol, user.id, charName, robloxUser, corpId, desiredRank, reason]
    );

    const adminChannel = guild.channels.cache.find(c => c.name === '📂・solicitações-de-cargos')
      || guild.channels.cache.find(c => c.name === '📋・solicitações-corporacoes');

    if (adminChannel) {
      const embed = baseEmbed(
        `📂 Solicitação de Ingresso — ${corp.id}`,
        `**Protocolo:** \`${protocol}\`
**Usuário:** ${user}
**Personagem:** ${charName}
**Roblox:** ${robloxUser}
**Patente pretendida:** ${desiredRank}
**Motivo:** ${reason}`
      );
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`btn_req_approve_${protocol}`).setLabel('Aprovar').setEmoji('✅').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId(`btn_req_reject_${protocol}`).setLabel('Recusar').setEmoji('❌').setStyle(ButtonStyle.Danger)
      );
      await adminChannel.send({ embeds: [embed], components: [row] });
    }

    await logEvent(guild, 'SOLICITACAO_CRIADA', user.id, null, `Protocolo ${protocol} para **${corpId}** (${desiredRank}).`);
    return interaction.editReply({
      embeds: [successEmbed('Solicitação registrada!', `Protocolo: \`${protocol}\`
Sua solicitação foi enviada para a administração da **${corp.id}**.`)]
    });
  }

  // RECUSA DE SOLICITAÇÃO
  if (customId.startsWith('modal_req_reject_')) {
    await interaction.deferReply({ ephemeral: true });
    const protocol = customId.replace('modal_req_reject_', '');
    const reason = interaction.fields.getTextInputValue('reject_reason').trim();
    const req = await db.get(`SELECT * FROM corp_requests WHERE protocol = ?`, [protocol]);
    if (!req) return interaction.editReply({ content: 'Solicitação não encontrada.' });

    await db.run(
      `UPDATE corp_requests SET status = 'REJECTED', reviewed_by = ?, review_note = ?, reviewed_at = CURRENT_TIMESTAMP WHERE protocol = ?`,
      [user.id, reason, protocol]
    );
    const targetMember = await guild.members.fetch(req.user_id).catch(() => null);
    if (targetMember) {
      targetMember.send({
        embeds: [errorEmbed('Solicitação Recusada', `Sua solicitação \`${protocol}\` (${req.corporation}) foi recusada.
**Justificativa:** ${reason}`)]
      }).catch(() => {});
    }
    await logEvent(guild, 'SOLICITACAO_RECUSADA', user.id, req.user_id, `Protocolo ${protocol} recusado. Motivo: ${reason}`);
    return interaction.editReply({ embeds: [successEmbed('Recusada', `Solicitação \`${protocol}\` recusada com sucesso.`)] });
  }

  // CORREGEDORIA - DENÚNCIA
  if (customId === 'modal_denuncia') {
    await interaction.deferReply({ ephemeral: true });
    const accusedName = interaction.fields.getTextInputValue('accused_name').trim();
    const accusedCorp = interaction.fields.getTextInputValue('accused_corp').trim();
    const occDate = interaction.fields.getTextInputValue('occurrence_date').trim();
    const description = interaction.fields.getTextInputValue('description').trim();
    const evidence = interaction.fields.getTextInputValue('evidence').trim();
    const protocol = generateProtocol('CORR');

    await db.run(
      `INSERT INTO reports (protocol, reporter_id, reporter_name, accused_name, accused_corp, occurrence_date, description, evidence)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [protocol, user.id, user.tag, accusedName, accusedCorp || null, occDate || null, description, evidence || null]
    );

    const ch = guild.channels.cache.find(c => c.name === '📂・denúncias-recebidas');
    if (ch) {
      const embed = baseEmbed(
        `⚖️ Nova Denúncia — ${protocol}`,
        `**Denunciado:** ${accusedName}
**Corporação/Patente:** ${accusedCorp || 'Não informado'}
**Data aprox.:** ${occDate || 'Não informada'}
**Descrição:** ${description}
**Evidências:** ${evidence || 'Nenhuma'}`,
        0xE74C3C
      );
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`btn_rep_analyze_${protocol}`).setLabel('Marcar em análise').setEmoji('🔍').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId(`btn_rep_close_${protocol}`).setLabel('Concluir').setEmoji('✅').setStyle(ButtonStyle.Success)
      );
      await ch.send({ embeds: [embed], components: [row] });
    }

    await logEvent(guild, 'DENUNCIA_REGISTRADA', user.id, null, `Protocolo ${protocol} registrado contra **${accusedName}**.`);
    return interaction.editReply({
      embeds: [successEmbed('Denúncia registrada', `Protocolo exclusivo: \`${protocol}\`
Guarde este protocolo para acompanhamento.`)]
    });
  }

  // CORREGEDORIA - CONSULTA PROTOCOLO
  if (customId === 'modal_corr_consultar') {
    const protocol = interaction.fields.getTextInputValue('protocol').trim().toUpperCase();
    const rep = await db.get(`SELECT * FROM reports WHERE protocol = ?`, [protocol]);
    if (!rep) return interaction.reply({ content: '❌ Protocolo não encontrado.', ephemeral: true });
    if (rep.reporter_id !== user.id && !isCorregedoria(member)) {
      return interaction.reply({ content: '❌ Você não tem permissão para visualizar esta denúncia.', ephemeral: true });
    }
    return interaction.reply({
      embeds: [infoEmbed(`Protocolo ${rep.protocol}`, `**Status:** ${rep.status}
**Denunciado:** ${rep.accused_name}
**Registrado em:** ${rep.created_at}`)],
      ephemeral: true
    });
  }

  // INFLUENCIADOR - CANDIDATURA
  if (customId === 'modal_influencer') {
    await interaction.deferReply({ ephemeral: true });
    const name = interaction.fields.getTextInputValue('inf_name').trim();
    const roblox = interaction.fields.getTextInputValue('inf_roblox').trim();
    const platform = interaction.fields.getTextInputValue('inf_platform').trim();
    const followers = interaction.fields.getTextInputValue('inf_followers').trim();
    const reason = interaction.fields.getTextInputValue('inf_reason').trim();
    const protocol = generateProtocol('INF');

    await db.run(
      `INSERT INTO influencers (user_id, name, discord_tag, roblox_username, platform, profile_link, followers, content_type, reason, protocol, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')
       ON CONFLICT(user_id) DO UPDATE SET
         name = excluded.name, roblox_username = excluded.roblox_username, platform = excluded.platform,
         followers = excluded.followers, reason = excluded.reason, protocol = excluded.protocol, status = 'PENDING'`,
      [user.id, name, user.tag, roblox, platform, platform, followers, followers, reason, protocol]
    );

    const adminCh = guild.channels.cache.find(c => c.name === '📊・painel-administrativo')
      || guild.channels.cache.find(c => c.name === '📝・candidatura-influencer');
    if (adminCh) {
      const embed = baseEmbed(
        `⭐ Nova Candidatura de Influenciador — ${protocol}`,
        `**Candidato:** ${user}
**Nome:** ${name}
**Roblox:** ${roblox}
**Plataforma/Link:** ${platform}
**Seguidores/Conteúdo:** ${followers}
**Motivo:** ${reason}`
      );
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`btn_inf_approve_${user.id}`).setLabel('Aprovar').setEmoji('✅').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId(`btn_inf_reject_${user.id}`).setLabel('Recusar').setEmoji('❌').setStyle(ButtonStyle.Danger)
      );
      await adminCh.send({ embeds: [embed], components: [row] });
    }

    return interaction.editReply({
      embeds: [successEmbed('Candidatura enviada!', `Protocolo: \`${protocol}\`
Aguarde a análise da nossa equipe.`)]
    });
  }
}

async function handleSlashCommand(interaction) {
  const { commandName, guild, user, member } = interaction;
  const db = await getDb();

  if (commandName === 'ping') {
    return interaction.reply({
      embeds: [infoEmbed('Pong! 🏓', `Latência da API: **${interaction.client.ws.ping}ms**`)],
      ephemeral: true
    });
  }

  if (commandName === 'resetar-servidor') {
    if (interaction.user.id !== interaction.guild.ownerId) {
      return interaction.reply({
        content: '❌ Apenas o **Dono do Servidor** pode executar o reset total.',
        ephemeral: true
      });
    }
    const recriar = interaction.options.getBoolean('recriar_estrutura');
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(recriar ? 'btn_reset_confirm_rebuild' : 'btn_reset_confirm_yes')
        .setLabel(recriar ? 'SIM, APAGAR TUDO E RECRIAR' : 'SIM, APAGAR TUDO')
        .setEmoji('⚠️')
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId('btn_reset_confirm_cancel')
        .setLabel('CANCELAR')
        .setStyle(ButtonStyle.Secondary)
    );
    return interaction.reply({
      embeds: [
        errorEmbed(
          '⚠️ CONFIRMAÇÃO DE RESET TOTAL',
          `Esta ação é **IRREVERSÍVEL** e vai apagar:
• Todos os canais e categorias existentes
• Todos os cargos abaixo do cargo do bot
• Os vínculos de painéis antigos no banco

Modo selecionado: **${recriar ? 'Apagar tudo e recriar a estrutura do BH CITY RP' : 'Apenas apagar tudo (deixar o servidor zerado)'}**`
        )
      ],
      components: [row],
      ephemeral: true
    });
  }

  if (commandName === 'configurar' || commandName === 'painel') {
    if (!isGlobalAdmin(member)) {
      return interaction.reply({ content: '❌ Você não possui autorização para executar este comando.', ephemeral: true });
    }
    await interaction.deferReply({ ephemeral: true });
    const res = await runFullSetup(guild);
    await logEvent(guild, 'CONFIGURACAO', user.id, null, `Estrutura verificada/atualizada (${res.rolesCount} cargos, ${res.channelsCount} canais).`);
    return interaction.editReply({
      embeds: [successEmbed('Configuração concluída!', `Estrutura verificada sem duplicar canais ou cargos.
• Cargos gerenciados: **${res.rolesCount}**
• Canais verificados: **${res.channelsCount}**`)]
    });
  }

  if (commandName === 'relatorio') {
    if (!isGlobalAdmin(member)) return interaction.reply({ content: '❌ Sem permissão.', ephemeral: true });
    const cads = await db.get(`SELECT COUNT(*) as total FROM registrations`);
    const tks = await db.get(`SELECT COUNT(*) as total FROM tickets`);
    const reqs = await db.get(`SELECT COUNT(*) as total FROM corp_requests`);
    const reps = await db.get(`SELECT COUNT(*) as total FROM reports`);
    return interaction.reply({
      embeds: [baseEmbed('📈 Relatório Geral — BH CITY RP', `• Cadastros concluídos: **${cads.total}**
• Tickets registrados: **${tks.total}**
• Solicitações de corporação: **${reqs.total}**
• Denúncias na corregedoria: **${reps.total}**`)],
      ephemeral: true
    });
  }

  if (['promover', 'rebaixar', 'remover-corporacao'].includes(commandName)) {
    const target = interaction.options.getUser('usuario');
    const corpId = interaction.options.getString('corporacao');
    const reason = interaction.options.getString('justificativa');
    const auth = await canManageCorporationMember(member, corpId, target.id);
    if (!auth.allowed) return interaction.reply({ content: `❌ ${auth.reason}`, ephemeral: true });

    const corp = CORPORATIONS[corpId];
    const targetMember = await guild.members.fetch(target.id).catch(() => null);

    if (commandName === 'remover-corporacao') {
      await db.run(`DELETE FROM corp_members WHERE user_id = ? AND corporation = ?`, [target.id, corpId]);
      await db.run(
        `INSERT INTO corp_history (user_id, corporation, action, reason, executed_by) VALUES (?, ?, 'REMOCAO', ?, ?)`,
        [target.id, corpId, reason, user.id]
      );
      if (targetMember) {
        const mainRole = guild.roles.cache.find(r => r.name === corp.mainRole);
        if (mainRole) await targetMember.roles.remove(mainRole).catch(() => {});
      }
      await logEvent(guild, 'CORPORACAO_REMOCAO', user.id, target.id, `Removido de ${corpId}. Motivo: ${reason}`);
      return interaction.reply({ embeds: [successEmbed('Membro removido', `${target} removido da **${corpId}**.`)], ephemeral: true });
    }

    const newRankText = interaction.options.getString('patente');
    const matchedRank = corp.ranks.find(r => r.name.toLowerCase().includes(newRankText.toLowerCase())) || { name: newRankText, level: 20 };

    const authRank = await canManageCorporationMember(member, corpId, target.id, matchedRank.level);
    if (!authRank.allowed) return interaction.reply({ content: `❌ ${authRank.reason}`, ephemeral: true });

    const prev = await db.get(`SELECT * FROM corp_members WHERE user_id = ? AND corporation = ?`, [target.id, corpId]);
    await db.run(
      `INSERT INTO corp_members (user_id, corporation, rank_name, rank_level)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id, corporation) DO UPDATE SET rank_name = excluded.rank_name, rank_level = excluded.rank_level, updated_at = CURRENT_TIMESTAMP`,
      [target.id, corpId, matchedRank.name, matchedRank.level]
    );
    await db.run(
      `INSERT INTO corp_history (user_id, corporation, action, previous_rank, new_rank, reason, executed_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [target.id, corpId, commandName.toUpperCase(), prev?.rank_name || null, matchedRank.name, reason, user.id]
    );
    await logEvent(guild, commandName.toUpperCase(), user.id, target.id, `${corpId}: ${prev?.rank_name || 'N/A'} → **${matchedRank.name}** | ${reason}`);
    return interaction.reply({ embeds: [successEmbed('Hierarquia atualizada', `${target} agora é **${matchedRank.name}** na **${corpId}**.`)], ephemeral: true });
  }

  if (commandName === 'consultar-hierarquia') {
    const corpId = interaction.options.getString('corporacao');
    const corp = CORPORATIONS[corpId];
    const list = corp.ranks.map(r => `• **${r.name}** (Nível ${r.level})`).join('\n');
    return interaction.reply({
      embeds: [baseEmbed(`${corp.emoji} Hierarquia — ${corp.name}`, list)],
      ephemeral: true
    });
  }

  if (commandName === 'historico-disciplinar') {
    const target = interaction.options.getUser('usuario');
    const rows = await db.all(`SELECT * FROM corp_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 10`, [target.id]);
    const desc = rows.length
      ? rows.map(r => `• **[${r.corporation}] ${r.action}** — ${r.new_rank || ''} (${r.reason || 'Sem motivo'})`).join('\n')
      : 'Nenhum registro encontrado para este usuário.';
    return interaction.reply({ embeds: [baseEmbed(`📜 Histórico — ${target.tag}`, desc)], ephemeral: true });
  }

  if (commandName === 'cadastro') {
    const sub = interaction.options.getSubcommand();
    const target = interaction.options.getUser('usuario');
    if (sub === 'consultar') {
      const reg = await db.get(`SELECT * FROM registrations WHERE user_id = ?`, [target.id]);
      if (!reg) return interaction.reply({ content: 'Cadastro não encontrado.', ephemeral: true });
      return interaction.reply({
        embeds: [infoEmbed(`Cadastro — ${target.tag}`, `**Personagem:** ${reg.character_name} (${reg.character_age})
**Roblox:** ${reg.roblox_username}
**Experiência:** ${reg.rp_experience}
**Bio:** ${reg.character_bio}`)],
        ephemeral: true
      });
    }
    if (!isGlobalAdmin(member)) return interaction.reply({ content: '❌ Sem permissão.', ephemeral: true });
    const newName = interaction.options.getString('nome_personagem');
    const newRoblox = interaction.options.getString('roblox');
    if (newName) await db.run(`UPDATE registrations SET character_name = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?`, [newName, target.id]);
    if (newRoblox) await db.run(`UPDATE registrations SET roblox_username = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?`, [newRoblox, target.id]);
    return interaction.reply({ embeds: [successEmbed('Cadastro atualizado', `Dados de ${target} atualizados.`)], ephemeral: true });
  }

  if (commandName === 'ticket') {
    const sub = interaction.options.getSubcommand();
    if (sub === 'adicionar') {
      const target = interaction.options.getUser('usuario');
      await interaction.channel.permissionOverwrites.edit(target.id, { ViewChannel: true, SendMessages: true, ReadMessageHistory: true });
      return interaction.reply({ content: `✅ ${target} adicionado ao ticket.` });
    }
    if (sub === 'fechar') {
      return interaction.reply({ content: 'Use o botão **🔒 FECHAR TICKET** no canal do atendimento.', ephemeral: true });
    }
  }

  if (commandName === 'solicitacao') {
    const sub = interaction.options.getSubcommand();
    const protocol = interaction.options.getString('protocolo').toUpperCase();
    const req = await db.get(`SELECT * FROM corp_requests WHERE protocol = ?`, [protocol]);
    if (!req) return interaction.reply({ content: '❌ Solicitação não encontrada.', ephemeral: true });

    if (sub === 'consultar') {
      return interaction.reply({
        embeds: [infoEmbed(`Solicitação ${req.protocol}`, `**Usuário:** <@${req.user_id}>
**Corporação:** ${req.corporation}
**Patente:** ${req.desired_rank}
**Status:** ${req.status}`)],
        ephemeral: true
      });
    }
    const auth = await canManageCorporationMember(member, req.corporation);
    if (!auth.allowed) return interaction.reply({ content: `❌ ${auth.reason}`, ephemeral: true });

    if (sub === 'aprovar') {
      await db.run(`UPDATE corp_requests SET status = 'APPROVED', reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP WHERE protocol = ?`, [user.id, protocol]);
      return interaction.reply({ embeds: [successEmbed('Aprovada', `Solicitação **${protocol}** aprovada.`)], ephemeral: true });
    }
    if (sub === 'recusar') {
      const motivo = interaction.options.getString('motivo');
      await db.run(`UPDATE corp_requests SET status = 'REJECTED', reviewed_by = ?, review_note = ?, reviewed_at = CURRENT_TIMESTAMP WHERE protocol = ?`, [user.id, motivo, protocol]);
      return interaction.reply({ embeds: [successEmbed('Recusada', `Solicitação **${protocol}** recusada.`)], ephemeral: true });
    }
  }

  if (commandName === 'corporacao') {
    const sub = interaction.options.getSubcommand();
    const target = interaction.options.getUser('usuario');
    const corpId = interaction.options.getString('corporacao');
    const motivo = interaction.options.getString('motivo');
    const auth = await canManageCorporationMember(member, corpId, target.id);
    if (!auth.allowed) return interaction.reply({ content: `❌ ${auth.reason}`, ephemeral: true });

    if (sub === 'adicionar') {
      const patente = interaction.options.getString('patente');
      await db.run(
        `INSERT INTO corp_members (user_id, corporation, rank_name, rank_level) VALUES (?, ?, ?, 20)
         ON CONFLICT(user_id, corporation) DO UPDATE SET rank_name = excluded.rank_name, updated_at = CURRENT_TIMESTAMP`,
        [target.id, corpId, patente]
      );
      await logEvent(guild, 'CORPORACAO_ADD', user.id, target.id, `${corpId} — ${patente} | ${motivo}`);
      return interaction.reply({ embeds: [successEmbed('Adicionado', `${target} adicionado à **${corpId}** como **${patente}**.`)], ephemeral: true });
    }
    if (sub === 'remover') {
      await db.run(`DELETE FROM corp_members WHERE user_id = ? AND corporation = ?`, [target.id, corpId]);
      await logEvent(guild, 'CORPORACAO_REMOVE', user.id, target.id, `${corpId} | ${motivo}`);
      return interaction.reply({ embeds: [successEmbed('Removido', `${target} removido da **${corpId}**.`)], ephemeral: true });
    }
  }
}

module.exports = { handleButton, handleModal, handleSlashCommand };
