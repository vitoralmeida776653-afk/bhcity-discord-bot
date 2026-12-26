require('dotenv').config();
const {
  Client, GatewayIntentBits, Partials, ChannelType, PermissionFlagsBits, EmbedBuilder,
  ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, ModalBuilder,
  TextInputBuilder, TextInputStyle, AttachmentBuilder
} = require('discord.js');
const { corporations, baseRoles } = require('./config');

if (!process.env.DISCORD_TOKEN) { console.error('DISCORD_TOKEN não foi configurado.'); process.exit(1); }
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers], partials: [Partials.Channel] });
const BRAND = 0xC99A38;
const OWNER = '👑 Dono do Jogo';
const STAFF = ['👑 Dono do Jogo','🤝 Amigo do Dono','🛡️ Administrador','🔧 Admin','🧰 Staff Discord','🧹 Moderador'];
const LOG_CHANNEL = '📦・cargos-para-setar';
const MENU_CHANNEL = '🧭・menu-adm';
const UNVERIFIED = '🔒 Não Verificado';
const VERIFIED = '👤 Membro';

function embed(title, description) { return new EmbedBuilder().setColor(BRAND).setTitle(title).setDescription(description).setFooter({ text: 'BH CITY • Central oficial de atendimento' }).setTimestamp(); }
function hasStaff(member) { return member.permissions.has(PermissionFlagsBits.Administrator) || member.roles.cache.some(r => STAFF.includes(r.name)); }
function safeName(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9-]/g,'-').replace(/-+/g,'-').slice(0,18) || 'membro'; }
async function getOrCreateRole(guild, name) { return guild.roles.cache.find(r => r.name === name) || guild.roles.create({ name, reason: 'Estrutura inicial BH City' }); }
async function getOrCreateCategory(guild, name, overwrites = []) {
  return guild.channels.cache.find(c => c.type === ChannelType.GuildCategory && c.name === name) || guild.channels.create({ name, type: ChannelType.GuildCategory, permissionOverwrites: overwrites });
}
async function getOrCreateText(guild, name, parent, overwrites) {
  return guild.channels.cache.find(c => c.name === name && c.parentId === parent.id) || guild.channels.create({ name, type: ChannelType.GuildText, parent: parent.id, permissionOverwrites: overwrites });
}
async function createStructure(guild) {
  await guild.roles.fetch();
  const everyone = guild.roles.everyone;
  const roles = {};
  for (const name of baseRoles) roles[name] = await getOrCreateRole(guild, name);
  roles[UNVERIFIED] = await getOrCreateRole(guild, UNVERIFIED);
  roles[VERIFIED] = roles['👤 Membro'];
  roles['🧑‍💼 Secretário de Segurança Pública'] = await getOrCreateRole(guild, '🧑‍💼 Secretário de Segurança Pública');
  for (const corp of corporations) {
    roles[`${corp.key} base`] = await getOrCreateRole(guild, `${corp.emoji} ${corp.key} • Integrante`);
    for (const rank of corp.ranks) roles[rank] = await getOrCreateRole(guild, rank);
    roles[corp.corregedor] = await getOrCreateRole(guild, corp.corregedor);
  }
  const staffRoles = STAFF.map(n => roles[n]).filter(Boolean);
  const owner = roles[OWNER];
  const secretary = roles['🧑‍💼 Secretário de Segurança Pública'];
  const staffView = [{ id:everyone.id, deny:[PermissionFlagsBits.ViewChannel] }, { id:client.user.id, allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.ManageChannels] }, ...[...staffRoles, secretary, owner].filter(Boolean).map(r => ({ id:r.id, allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory] }))];
  const registration = await getOrCreateCategory(guild, '📝・CADASTRO');
  const registrationChannel = await getOrCreateText(guild, '📝・fazer-cadastro', registration);
  await registrationChannel.permissionOverwrites.edit(everyone.id, { ViewChannel:true, ReadMessageHistory:true, SendMessages:false });
  const community = await getOrCreateCategory(guild, '💬・COMUNIDADE');
  await getOrCreateText(guild, '💬・chat-geral', community);
  await getOrCreateText(guild, '📢・anúncios', community, [{ id:everyone.id, allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.ReadMessageHistory], deny:[PermissionFlagsBits.SendMessages] }, ...staffView.filter(x=>x.id!==everyone.id)]);
  await getOrCreateText(guild, '💡・sugestões', community);
  const info = await getOrCreateCategory(guild, '📌・INFORMAÇÕES');
  await getOrCreateText(guild, '📜・regras', info);
  await getOrCreateText(guild, '🗺️・sobre-o-bh-city', info);
  const support = await getOrCreateCategory(guild, '🎫・ATENDIMENTO');
  const openingChannel = await getOrCreateText(guild, '🎟️・abrir-atendimento', support);
  const complaintPanelChannel = await getOrCreateText(guild, '⚖️・denunciar-a-corregedoria', support);
  const howToChannel = await getOrCreateText(guild, '🧭・como-denunciar', support);
  // Áreas comuns ficam invisíveis até o cadastro ser concluído. O canal de cadastro permanece público.
  for (const cat of [community, info, support]) {
    await cat.permissionOverwrites.edit(everyone.id, { ViewChannel:false });
    await cat.permissionOverwrites.edit(roles[VERIFIED].id, { ViewChannel:true, ReadMessageHistory:true, SendMessages:true });
    for (const r of staffRoles) await cat.permissionOverwrites.edit(r.id, { ViewChannel:true, ReadMessageHistory:true, SendMessages:true });
  }
  const recentRegistration = await registrationChannel.messages.fetch({ limit:25 }).catch(()=>null);
  if (!recentRegistration?.some(m=>m.author.id===client.user.id && m.embeds.some(e=>e.title==='📝 CADASTRO OBRIGATÓRIO • BH CITY'))) await registrationChannel.send({ embeds:[embed('📝 CADASTRO OBRIGATÓRIO • BH CITY','Ao entrar no servidor, conclua seu cadastro para liberar a comunidade. Clique no botão abaixo e informe apenas seu usuário Roblox e personagem de RP.')] , components:[new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('registration:start').setLabel('📝 Fazer cadastro').setStyle(ButtonStyle.Success))] }).catch(()=>{});
  const tickets = await getOrCreateCategory(guild, '🔒・TICKETS', staffView);
  await getOrCreateCategory(guild, '🔒・DENÚNCIAS', [{id:everyone.id,deny:[PermissionFlagsBits.ViewChannel]},{id:client.user.id,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.ManageChannels]}]);
  const admin = await getOrCreateCategory(guild, '🛠️・EQUIPE', staffView);
  await getOrCreateText(guild, MENU_CHANNEL, admin);
  await getOrCreateText(guild, '🧾・registro-de-decisoes', admin);
  const ownerOnly = [{ id:everyone.id, deny:[PermissionFlagsBits.ViewChannel] }, { id:owner.id, allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory] }, { id:client.user.id, allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.ManageChannels] }];
  await getOrCreateText(guild, LOG_CHANNEL, await getOrCreateCategory(guild, '👑・GESTÃO DO JOGO', ownerOnly), ownerOnly);

  for (const corp of corporations) {
    const baseRole = roles[`${corp.key} base`];
    const corpRoles = corp.ranks.map(n => roles[n]);
    const allowed = [baseRole, ...corpRoles, secretary, owner].filter(Boolean);
    const overwrites = [{ id:everyone.id, deny:[PermissionFlagsBits.ViewChannel] }, ...allowed.map(r=>({ id:r.id, allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.SendMessages,PermissionFlagsBits.Connect,PermissionFlagsBits.Speak] }))];
    const cat = await getOrCreateCategory(guild, `${corp.emoji}・${corp.key}`, overwrites);
    await getOrCreateText(guild, `💬・chat-${corp.key.toLowerCase()}`, cat, overwrites);
    const voicePerms = overwrites.map(x=>({ ...x }));
    if (!guild.channels.cache.find(c=>c.name===`🎙️・copom-${corp.key.toLowerCase()}` && c.parentId===cat.id)) await guild.channels.create({ name:`🎙️・copom-${corp.key.toLowerCase()}`, type:ChannelType.GuildVoice, parent:cat.id, permissionOverwrites:voicePerms }).catch(()=>{});
    const senior = corp.ranks.slice(corp.majorIndex).map(n=>roles[n]).filter(Boolean);
    const seniorPerms = [{ id:everyone.id, deny:[PermissionFlagsBits.ViewChannel] }, ...senior.map(r=>({ id:r.id, allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.SendMessages] })), { id:secretary.id, allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.SendMessages] }, { id:owner.id, allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.SendMessages] }];
    await getOrCreateText(guild, `🏛️・estado-maior-${corp.key.toLowerCase()}`, cat, seniorPerms);
    const highCommand = corp.ranks.slice(corp.highCommandIndex).map(n=>roles[n]).filter(Boolean);
    const highPerms = [{ id:everyone.id, deny:[PermissionFlagsBits.ViewChannel] }, ...highCommand.map(r=>({ id:r.id, allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.SendMessages] })), { id:owner.id, allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.SendMessages] }, { id:client.user.id, allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.SendMessages] }];
    const highCat = await getOrCreateCategory(guild, `⭐・ALTO-COMANDO-${corp.key}`, highPerms);
    await getOrCreateText(guild, `⭐・alto-comando-${corp.key.toLowerCase()}`, highCat, highPerms);
    const commanderRole = roles[corp.commander];
    const corregedorRole = roles[corp.corregedor];
    const corregedoriaPerms = [{ id:everyone.id, deny:[PermissionFlagsBits.ViewChannel] }, ...[commanderRole,corregedorRole].filter(Boolean).map(r=>({ id:r.id, allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.SendMessages,PermissionFlagsBits.AttachFiles] })), { id:client.user.id, allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ManageChannels] }];
    const corregedoriaCat = await getOrCreateCategory(guild, `⚖️・CORREGEDORIA-${corp.key}`, corregedoriaPerms);
    await getOrCreateText(guild, `📥・denuncias-${corp.key.toLowerCase()}`, corregedoriaCat, corregedoriaPerms);
    await getOrCreateText(guild, `🗂️・registros-${corp.key.toLowerCase()}`, corregedoriaCat, corregedoriaPerms);
  }
  return { roles, tickets, openingChannel, complaintPanelChannel, howToChannel };
}

async function publishPanel(channel, title, description, components, image = false) {
  if (!channel) return;
  const recent = await channel.messages.fetch({ limit: 50 }).catch(() => null);
  const existing = recent?.find(m => m.author.id === client.user.id && m.embeds.some(e => e.title === title));
  if (existing) return existing;
  const panel = embed(title, description);
  const payload = { embeds: [panel], components };
  if (image) {
    const file = new AttachmentBuilder(require('path').join(__dirname, '../assets/bhcity-logo.jpeg'));
    panel.setImage('attachment://bhcity-logo.jpeg');
    payload.files = [file];
  }
  return channel.send(payload);
}

async function publishAllPanels(guild, structure) {
  const rows = [
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('ticket:general').setLabel('🎫 Atendimento').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('ticket:role').setLabel('🎖️ Solicitar cargo').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('ticket:influencer').setLabel('🎥 Influenciador').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('ticket:supporter').setLabel('💎 Apoiar').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('ticket:suggestion').setLabel('💡 Sugestão').setStyle(ButtonStyle.Secondary)
    ),
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('ticket:complaint').setLabel('⚖️ Denunciar à corregedoria').setStyle(ButtonStyle.Danger)
    )
  ];
  await publishPanel(structure.openingChannel, '🎫 CENTRAL DE ATENDIMENTO • BH CITY', 'Escolha abaixo o tipo de atendimento. O bot abrirá um canal privado visível para você e para a equipe responsável.', rows, true);
  await publishPanel(structure.complaintPanelChannel, '⚖️ CORREGEDORIA • BH CITY', 'Para registrar uma denúncia sigilosa, clique no botão abaixo e selecione a corporação relacionada. O atendimento será encaminhado em canal privado.', [new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('ticket:complaint').setLabel('⚖️ Registrar denúncia').setStyle(ButtonStyle.Danger))]);
  await publishPanel(structure.howToChannel, '📚 COMO FUNCIONA A DENÚNCIA', '1. Abra o painel da corregedoria.\n2. Selecione a corporação relacionada.\n3. Descreva o ocorrido com clareza.\n4. Anexe provas no canal privado criado pelo bot.\n\nO acesso ao relato fica restrito à equipe responsável.');
}

async function openTicket(interaction, kind, requestedRole = '') {
  const guild = interaction.guild;
  const category = guild.channels.cache.find(c=>c.type===ChannelType.GuildCategory && c.name==='🔒・TICKETS');
  if (!category) return interaction.reply({ content:'A estrutura ainda não foi criada. Peça à administração para executar /configurar.', ephemeral:true });
  const existing = guild.channels.cache.find(c=>c.parentId===category.id && c.topic?.includes(`owner=${interaction.user.id}`));
  if (existing) return interaction.reply({ content:`Você já possui um atendimento aberto: ${existing}`, ephemeral:true });
  const channel = await guild.channels.create({
    name:`ticket-${safeName(interaction.user.username)}`,
    type:ChannelType.GuildText, parent:category.id,
    topic:`owner=${interaction.user.id};kind=${kind};requested=${requestedRole}`,
    permissionOverwrites:[
      { id:guild.roles.everyone.id, deny:[PermissionFlagsBits.ViewChannel] },
      { id:interaction.user.id, allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.AttachFiles] },
      ...STAFF.map(n=>guild.roles.cache.find(r=>r.name===n)).filter(Boolean).map(r=>({ id:r.id, allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory] })),
      ...guild.roles.cache.filter(r=>r.name==='🧑‍💼 Secretário de Segurança Pública').map(r=>({ id:r.id, allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.ReadMessageHistory] }))
    ]
  });
  await interaction.reply({ content:`Atendimento criado: ${channel}`, ephemeral:true });
  await channel.send({ content:`<@${interaction.user.id}>`, embeds:[embed(`📩 ${kind}`, `**Solicitante:** ${interaction.user}\n**Pedido:** ${requestedRole || 'Atendimento geral'}\n\nPreencha o formulário que será aberto pelo painel ou envie os dados solicitados aqui.`)], components:[new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId(`review:${channel.id}`).setLabel('Enviar para avaliação').setStyle(ButtonStyle.Primary),new ButtonBuilder().setCustomId(`close:${channel.id}`).setLabel('Fechar atendimento').setStyle(ButtonStyle.Secondary))] });
}

function corporationSelect() {
  return new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId('choose_corp').setPlaceholder('Primeiro, selecione a corporação').addOptions(corporations.map(c=>({ label:c.name, value:c.key, description:`Cargos disponíveis: ${c.ranks.length}` }))));
}
function roleSelect(corpKey) {
  const corp=corporations.find(c=>c.key===corpKey);
  if(!corp) return null;
  return new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId('choose_role').setPlaceholder('Agora selecione o cargo desejado').addOptions(corp.ranks.map(rank=>({ label:rank.slice(0,100), value:rank.slice(0,100) }))));
}
function modalFor(kind, requested='') {
  const modal = new ModalBuilder().setCustomId(`form:${kind}:${encodeURIComponent(requested)}`).setTitle(kind==='influencer'?'Aplicação • Influenciador':'Solicitação de cargo • BH City');
  const fields = kind==='influencer' ? [
    ['roblox','Usuário Roblox','Ex.: @SeuUsuario',true],['social','Redes sociais e @','Cole links ou @ dos perfis',true],['followers','Seguidores por plataforma','Informe números aproximados',true],['portfolio','Links de vídeos/trabalhos','Envie links públicos',true],['plan','Projeto e contribuição ao BH City','O que pretende produzir e como divulgar?',true]
  ] : [
    ['roblox','Usuário Roblox','Seu nome de usuário no Roblox',true],['character','Nome do personagem no RP','Nome utilizado no personagem',true],['experience','Experiência na corporação/RP','Conte sua experiência relevante',true],['bio','História do personagem','História narrativa do personagem no RP',true],['motivation','Por que deseja esse cargo?','Explique sua motivação e compromisso',true]
  ];
  for (const [id,label,placeholder,required] of fields) modal.addComponents(new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId(id).setLabel(label).setPlaceholder(placeholder).setStyle(id==='bio'||id==='plan'||id==='experience'||id==='motivation'?TextInputStyle.Paragraph:TextInputStyle.Short).setRequired(required).setMaxLength(1000)));
  return modal;
}

client.once('ready',()=>console.log(`BH City Bot conectado como ${client.user.tag}`));
client.on('guildMemberAdd', async member => {
  try { const role = member.guild.roles.cache.find(r=>r.name===UNVERIFIED); if(role) await member.roles.add(role, 'Cadastro obrigatório BH CITY'); }
  catch(e) { console.error('Falha ao aplicar cargo de não verificado:', e); }
});
client.on('interactionCreate', async interaction=>{
  try {
    if (interaction.isChatInputCommand()) {
      if (interaction.commandName==='configurar') {
        await interaction.deferReply({ephemeral:true});
        const structure = await createStructure(interaction.guild);
        await publishAllPanels(interaction.guild, structure);
        return interaction.editReply('✅ Estrutura criada e painéis publicados nos canais de atendimento, corregedoria e orientações.');
      }
      if (interaction.commandName==='painel') {
        const file = new AttachmentBuilder(require('path').join(__dirname,'../assets/bhcity-logo.jpeg'));
        const panel = embed('🔺 CENTRAL BH CITY', 'Bem-vindo à central oficial do **BH City**!\n\n🎫 **Atendimento geral:** abra um ticket para falar com a equipe.\n🎖️ **Solicitar cargo:** escolha a corporação/cargo e envie sua trajetória no RP.\n🎥 **Seja Influenciador:** apresente suas redes, trabalhos e projeto.\n💎 **Seja um apoiador:** fale com a equipe sobre apoio ao projeto.\n💡 **Sugestões:** envie ideias para melhorar a cidade.\n⚖️ **Corregedoria:** relate uma conduta inadequada com privacidade.\n\n🔐 Cada solicitação é privada e analisada pela equipe. A aprovação não é automática.');
        panel.setImage('attachment://bhcity-logo.jpeg');
        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('ticket:general').setLabel('🎫 Atendimento').setStyle(ButtonStyle.Secondary),
          new ButtonBuilder().setCustomId('ticket:role').setLabel('🎖️ Solicitar cargo').setStyle(ButtonStyle.Primary),
          new ButtonBuilder().setCustomId('ticket:influencer').setLabel('🎥 Influenciador').setStyle(ButtonStyle.Success),
          new ButtonBuilder().setCustomId('ticket:supporter').setLabel('💎 Apoiar').setStyle(ButtonStyle.Secondary),
          new ButtonBuilder().setCustomId('ticket:suggestion').setLabel('💡 Sugestão').setStyle(ButtonStyle.Secondary)
        );
        const row2 = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('ticket:complaint').setLabel('⚖️ Denunciar à corregedoria').setStyle(ButtonStyle.Danger));
        await interaction.channel.send({ embeds:[panel], components:[row,row2], files:[file] });
        return interaction.reply({content:'Painel publicado.',ephemeral:true});
      }
      if (interaction.commandName==='fechar-ticket') { await interaction.reply({content:'🔒 Ticket encerrado pela equipe.',ephemeral:false}); setTimeout(()=>interaction.channel.delete().catch(()=>{}),4000); }
    }
    if (interaction.isButton()) {
      const id=interaction.customId;
      if (id==='registration:start') {
        const m=new ModalBuilder().setCustomId('registration:submit').setTitle('Cadastro • BH CITY');
        m.addComponents(
          new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('roblox').setLabel('Usuário Roblox').setPlaceholder('Seu @ no Roblox').setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(40)),
          new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('character').setLabel('Nome do personagem RP').setPlaceholder('Nome do personagem').setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(60)),
          new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('accept').setLabel('Confirma que leu as regras? Digite SIM').setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(5))
        ); return interaction.showModal(m);
      }
      if (id.startsWith('ticket:')) {
        const type=id.split(':')[1];
        if(type==='role') return interaction.reply({content:'Escolha a corporação. Em seguida, selecione o cargo específico. A equipe avaliará sua experiência e a história do personagem.',components:[corporationSelect()],ephemeral:true});
        if(type==='complaint') return interaction.reply({content:'Selecione a organização relacionada à denúncia. O relato será encaminhado somente ao corregedor daquela organização e ao respectivo comandante-geral/diretor responsável. Você poderá anexar provas no canal privado após a abertura.',components:[new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId('choose_complaint_corp').setPlaceholder('Selecione a organização').addOptions(corporations.map(c=>({label:c.name,value:c.key,description:'Abrir denúncia sigilosa'}))))],ephemeral:true});
        const kind=({general:'Atendimento geral',influencer:'Aplicação de influenciador',supporter:'Apoio ao projeto',suggestion:'Sugestão'})[type];
        if(type==='influencer') return interaction.showModal(modalFor('influencer'));
        return openTicket(interaction,kind);
      }
      if(id.startsWith('review:')) {
        if(!hasStaff(interaction.member)) return interaction.reply({content:'Somente a equipe pode encaminhar solicitações para avaliação.',ephemeral:true});
        const ch=interaction.guild.channels.cache.get(id.split(':')[1]);
        if(!ch) return interaction.reply({content:'Ticket não encontrado.',ephemeral:true});
        await interaction.reply({content:'📨 Solicitação encaminhada para a equipe. Um avaliador deve revisar as informações e decidir.',ephemeral:true});
        const menu=interaction.guild.channels.cache.find(c=>c.name===MENU_CHANNEL);
        if(menu) await menu.send({embeds:[embed('📥 Solicitação aguardando avaliação',`**Ticket:** ${ch}\n**Enviado por:** <@${ch.topic?.match(/owner=(\d+)/)?.[1]||'0'}>\n**Tipo:** ${ch.topic||'Não identificado'}`)],components:[new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId(`approve:${ch.id}`).setLabel('✅ Aprovar').setStyle(ButtonStyle.Success),new ButtonBuilder().setCustomId(`reject:${ch.id}`).setLabel('❌ Reprovar').setStyle(ButtonStyle.Danger))]});
      }
      if(id.startsWith('approve:') || id.startsWith('reject:')) {
        if(!hasStaff(interaction.member)) return interaction.reply({content:'Apenas a equipe pode decidir solicitações.',ephemeral:true});
        const [action,channelId]=id.split(':');
        const ticket=interaction.guild.channels.cache.get(channelId);
        if(!ticket) return interaction.reply({content:'O ticket não existe mais.',ephemeral:true});
        if(action==='reject') {
          const m=new ModalBuilder().setCustomId(`decision:reject:${channelId}`).setTitle('Justificativa da reprovação');
          m.addComponents(new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('reason').setLabel('Explique a decisão').setStyle(TextInputStyle.Paragraph).setRequired(true).setMaxLength(1000)));
          return interaction.showModal(m);
        }
        const requested=decodeURIComponent(ticket.topic?.match(/requested=([^;]*)/)?.[1]||'');
        const applicantId=ticket.topic?.match(/owner=(\d+)/)?.[1];
        let granted='';
        if(requested && applicantId) {
          const role=interaction.guild.roles.cache.find(r=>r.name===requested);
          const member=await interaction.guild.members.fetch(applicantId).catch(()=>null);
          if(role && member) { await member.roles.add(role,'Solicitação aprovada pelo painel BH City'); granted=role.name; }
        }
        const log=interaction.guild.channels.cache.find(c=>c.name===LOG_CHANNEL);
        if(log) await log.send({embeds:[embed('✅ Solicitação aprovada',`**Usuário Discord:** <@${applicantId||'0'}>\n**Cargo concedido:** ${granted||'Ver ticket'}\n**Solicitação:** ${ticket}\n**Decisão por:** ${interaction.user}`)]});
        await ticket.send({embeds:[embed('✅ Solicitação aprovada',`Sua solicitação foi aprovada por ${interaction.user}. ${granted?`Cargo concedido: **${granted}**.`:'A equipe informará os próximos passos.'}`)]});
        await interaction.update({content:`Aprovado por ${interaction.user}. ${granted?`Cargo aplicado: ${granted}`:'Sem cargo automático.'}`,components:[]});
      }
      if(id.startsWith('close:')) {
        const own=interaction.channel.topic?.match(/owner=(\d+)/)?.[1];
        if(own!==interaction.user.id && !hasStaff(interaction.member)) return interaction.reply({content:'Você não pode fechar este ticket.',ephemeral:true});
        await interaction.reply('🔒 Este ticket será encerrado em alguns segundos.'); setTimeout(()=>interaction.channel.delete().catch(()=>{}),5000);
      }
    }
    if(interaction.isModalSubmit() && interaction.customId==='registration:submit') {
      const accept=interaction.fields.getTextInputValue('accept').trim().toLowerCase();
      if(!['sim','s','yes'].includes(accept)) return interaction.reply({content:'Para concluir, confirme que leu as regras digitando SIM.',ephemeral:true});
      const verified=interaction.guild.roles.cache.find(r=>r.name===VERIFIED);
      const unverified=interaction.guild.roles.cache.find(r=>r.name===UNVERIFIED);
      if(!verified) return interaction.reply({content:'Cargo de membro não encontrado. Peça à administração para executar /configurar.',ephemeral:true});
      await interaction.member.roles.add(verified,'Cadastro concluído');
      if(unverified) await interaction.member.roles.remove(unverified,'Cadastro concluído');
      const logs=interaction.guild.channels.cache.find(c=>c.name===LOG_CHANNEL);
      if(logs) await logs.send({embeds:[embed('📝 Novo cadastro concluído',`**Discord:** ${interaction.user}
**Roblox:** ${interaction.fields.getTextInputValue('roblox')}
**Personagem:** ${interaction.fields.getTextInputValue('character')}`)]}).catch(()=>{});
      return interaction.reply({content:'✅ Cadastro concluído! Seu acesso à comunidade foi liberado.',ephemeral:true});
    }
    if(interaction.isStringSelectMenu() && interaction.customId==='choose_complaint_corp') {
      const corp=corporations.find(c=>c.key===interaction.values[0]);
      const modal=new ModalBuilder().setCustomId(`complaint:${corp.key}`).setTitle(`Denúncia • ${corp.key}`);
      for(const [id,label,style] of [['incident','O que aconteceu? (resumo)',TextInputStyle.Paragraph],['whenwhere','Quando e onde ocorreu?',TextInputStyle.Short],['involved','Pessoas/cargos envolvidos (se souber)',TextInputStyle.Short],['evidence','Descrição das provas/links (opcional)',TextInputStyle.Paragraph]]) modal.addComponents(new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId(id).setLabel(label).setStyle(style).setRequired(id!=='evidence').setMaxLength(1000)));
      return interaction.showModal(modal);
    }
    if(interaction.isModalSubmit() && interaction.customId.startsWith('complaint:')) {
      const corpKey=interaction.customId.split(':')[1]; const corp=corporations.find(c=>c.key===corpKey);
      if(!corp) return interaction.reply({content:'Organização inválida.',ephemeral:true});
      const category=interaction.guild.channels.cache.find(c=>c.type===ChannelType.GuildCategory && c.name==='🔒・DENÚNCIAS');
      if(!category) return interaction.reply({content:'A estrutura ainda não foi criada. Um administrador deve executar /configurar.',ephemeral:true});
      const commander=interaction.guild.roles.cache.find(r=>r.name===corp.commander); const corregedor=interaction.guild.roles.cache.find(r=>r.name===corp.corregedor);
      const perms=[{id:interaction.guild.roles.everyone.id,deny:[PermissionFlagsBits.ViewChannel]},{id:interaction.user.id,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.AttachFiles]},{id:client.user.id,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.ManageChannels]},...[commander,corregedor].filter(Boolean).map(r=>({id:r.id,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.AttachFiles]}))];
      const ch=await interaction.guild.channels.create({name:`denuncia-${corp.key.toLowerCase()}-${safeName(interaction.user.username)}`,type:ChannelType.GuildText,parent:category.id,topic:`owner=${interaction.user.id};kind=denuncia;corp=${corp.key}`,permissionOverwrites:perms});
      const fields=[['Relato', 'incident'],['Quando e onde','whenwhere'],['Envolvidos','involved'],['Provas/links','evidence']].map(([label,id])=>`**${label}:**\n${interaction.fields.getTextInputValue(id)||'Não informado'}`).join('\n\n');
      await ch.send({content:`<@${interaction.user.id}> ${corregedor?`<@&${corregedor.id}>`:''} ${commander?`<@&${commander.id}>`:''}`,embeds:[embed(`⚖️ Denúncia recebida • ${corp.name}`,`**Protocolo:** ${ch.id}\n**Denunciante:** ${interaction.user}\n\n${fields}\n\n📎 **Anexar provas:** envie arquivos, imagens ou vídeos como mensagem neste canal.\n🔐 Acesso restrito ao corregedor e ao comandante responsável.`)]});
      return interaction.reply({content:`Sua denúncia foi registrada em canal privado: ${ch}. Anexe as provas diretamente nele.`,ephemeral:true});
    }
    if(interaction.isStringSelectMenu() && interaction.customId==='choose_corp') { const row=roleSelect(interaction.values[0]); return interaction.update({content:'Agora escolha o cargo que deseja solicitar:',components:row?[row]:[]}); }
    if(interaction.isStringSelectMenu() && interaction.customId==='choose_role') return interaction.showModal(modalFor('role',interaction.values[0]));
    if(interaction.isModalSubmit() && interaction.customId.startsWith('form:')) {
      const [,kind,encoded]=interaction.customId.split(':');
      const requested=kind==='influencer'?'⭐ Influenciador Oficial':decodeURIComponent(encoded||'');
      const ticketKind=kind==='influencer'?'Aplicação de influenciador':`Solicitação de cargo: ${requested}`;
      await openTicket(interaction,ticketKind,requested);
      const ch=interaction.guild.channels.cache.find(c=>c.parent?.name==='🔒・TICKETS' && c.topic?.includes(`owner=${interaction.user.id}`));
      if(ch) {
        const keys=kind==='influencer'?['roblox','social','followers','portfolio','plan']:['roblox','character','experience','bio','motivation'];
        const labels=kind==='influencer'?['Usuário Roblox','Redes sociais','Seguidores','Portfólio','Projeto']:['Usuário Roblox','Personagem','Experiência','História do personagem','Motivação'];
        const desc=keys.map((k,i)=>`**${labels[i]}:**\n${interaction.fields.getTextInputValue(k)}`).join('\n\n');
        await ch.send({embeds:[embed('📝 Formulário recebido',desc)]});
      }
    }
    if(interaction.isModalSubmit() && interaction.customId.startsWith('decision:reject:')) {
      if(!hasStaff(interaction.member)) return interaction.reply({content:'Apenas a equipe pode decidir solicitações.',ephemeral:true});
      const channelId=interaction.customId.split(':')[2];
      const ticket=interaction.guild.channels.cache.get(channelId);
      const reason=interaction.fields.getTextInputValue('reason');
      const applicantId=ticket?.topic?.match(/owner=(\d+)/)?.[1];
      const log=interaction.guild.channels.cache.find(c=>c.name===LOG_CHANNEL);
      const result=`**Solicitante:** <@${applicantId||'0'}>\n**Ticket:** ${ticket||'não encontrado'}\n**Decisão por:** ${interaction.user}\n**Justificativa:** ${reason}`;
      if(log) await log.send({embeds:[embed('❌ Solicitação reprovada',result)]});
      if(ticket) await ticket.send({embeds:[embed('❌ Solicitação não aprovada',`A equipe decidiu não aprovar sua solicitação neste momento.\n**Justificativa:** ${reason}\nVocê poderá abrir uma nova solicitação quando atender aos critérios.`)]});
      return interaction.reply({content:'Reprovação registrada e justificativa enviada ao ticket.',ephemeral:true});
    }
  } catch(err) { console.error(err); if(interaction.isRepliable()&&!interaction.replied&&!interaction.deferred) await interaction.reply({content:'Ocorreu um erro. Avise a administração e confira o console do bot.',ephemeral:true}).catch(()=>{}); }
});
client.login(process.env.DISCORD_TOKEN);
