const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

const corpChoices = [
  { name: 'PMMG', value: 'PMMG' },
  { name: 'PRF', value: 'PRF' },
  { name: 'Exército Brasileiro', value: 'EB' },
  { name: 'PCMG', value: 'PCMG' },
  { name: 'CBMMG', value: 'CBMMG' }
];

const commands = [
  new SlashCommandBuilder()
    .setName('resetar-servidor')
    .setDescription('ATENÇÃO: Apaga TODOS os canais, categorias e cargos do servidor (Apenas Dono).')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addBooleanOption(o =>
      o.setName('recriar_estrutura')
        .setDescription('Recriar automaticamente a estrutura do BH CITY RP após limpar?')
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName('configurar')
    .setDescription('Cria categorias, canais, cargos, permissões e publica todos os painéis do BH CITY RP.')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  new SlashCommandBuilder()
    .setName('painel')
    .setDescription('Republica ou atualiza os painéis principais do servidor.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Verifica a latência e status do bot BH CITY RP.'),

  new SlashCommandBuilder()
    .setName('relatorio')
    .setDescription('Gera um relatório geral de cadastros, tickets, solicitações e denúncias.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  new SlashCommandBuilder()
    .setName('corporacao')
    .setDescription('Gerencia vínculos de corporações.')
    .addSubcommand(sub =>
      sub.setName('adicionar')
        .setDescription('Adiciona um membro a uma corporação.')
        .addUserOption(o => o.setName('usuario').setDescription('Usuário').setRequired(true))
        .addStringOption(o => o.setName('corporacao').setDescription('Corporação').setRequired(true).addChoices(...corpChoices))
        .addStringOption(o => o.setName('patente').setDescription('Nome da patente').setRequired(true))
        .addStringOption(o => o.setName('motivo').setDescription('Justificativa').setRequired(true))
    )
    .addSubcommand(sub =>
      sub.setName('remover')
        .setDescription('Remove um membro de uma corporação.')
        .addUserOption(o => o.setName('usuario').setDescription('Usuário').setRequired(true))
        .addStringOption(o => o.setName('corporacao').setDescription('Corporação').setRequired(true).addChoices(...corpChoices))
        .addStringOption(o => o.setName('motivo').setDescription('Justificativa').setRequired(true))
    ),

  new SlashCommandBuilder()
    .setName('promover')
    .setDescription('Promove um integrante dentro da sua própria corporação.')
    .addUserOption(o => o.setName('usuario').setDescription('Usuário').setRequired(true))
    .addStringOption(o => o.setName('corporacao').setDescription('Corporação').setRequired(true).addChoices(...corpChoices))
    .addStringOption(o => o.setName('patente').setDescription('Nova patente').setRequired(true))
    .addStringOption(o => o.setName('justificativa').setDescription('Justificativa da promoção').setRequired(true)),

  new SlashCommandBuilder()
    .setName('rebaixar')
    .setDescription('Rebaixa um integrante dentro da sua própria corporação.')
    .addUserOption(o => o.setName('usuario').setDescription('Usuário').setRequired(true))
    .addStringOption(o => o.setName('corporacao').setDescription('Corporação').setRequired(true).addChoices(...corpChoices))
    .addStringOption(o => o.setName('patente').setDescription('Nova patente').setRequired(true))
    .addStringOption(o => o.setName('justificativa').setDescription('Justificativa do rebaixamento').setRequired(true)),

  new SlashCommandBuilder()
    .setName('transferir')
    .setDescription('Transfere um integrante de corporação (requer autorização global).')
    .addUserOption(o => o.setName('usuario').setDescription('Usuário').setRequired(true))
    .addStringOption(o => o.setName('origem').setDescription('Corporação de origem').setRequired(true).addChoices(...corpChoices))
    .addStringOption(o => o.setName('destino').setDescription('Corporação de destino').setRequired(true).addChoices(...corpChoices))
    .addStringOption(o => o.setName('patente').setDescription('Patente na nova corporação').setRequired(true))
    .addStringOption(o => o.setName('justificativa').setDescription('Justificativa').setRequired(true)),

  new SlashCommandBuilder()
    .setName('remover-corporacao')
    .setDescription('Remove vínculo de um membro com uma corporação.')
    .addUserOption(o => o.setName('usuario').setDescription('Usuário').setRequired(true))
    .addStringOption(o => o.setName('corporacao').setDescription('Corporação').setRequired(true).addChoices(...corpChoices))
    .addStringOption(o => o.setName('justificativa').setDescription('Justificativa').setRequired(true)),

  new SlashCommandBuilder()
    .setName('consultar-hierarquia')
    .setDescription('Consulta a hierarquia independente de uma corporação.')
    .addStringOption(o => o.setName('corporacao').setDescription('Corporação').setRequired(true).addChoices(...corpChoices)),

  new SlashCommandBuilder()
    .setName('historico-disciplinar')
    .setDescription('Consulta o histórico de movimentações e registros de um usuário.')
    .addUserOption(o => o.setName('usuario').setDescription('Usuário').setRequired(true)),

  new SlashCommandBuilder()
    .setName('cadastro')
    .setDescription('Consulta ou atualiza cadastros de cidadãos.')
    .addSubcommand(sub =>
      sub.setName('consultar')
        .setDescription('Consulta o cadastro de um usuário.')
        .addUserOption(o => o.setName('usuario').setDescription('Usuário').setRequired(true))
    )
    .addSubcommand(sub =>
      sub.setName('atualizar')
        .setDescription('Atualiza o nome do personagem ou Roblox de um usuário.')
        .addUserOption(o => o.setName('usuario').setDescription('Usuário').setRequired(true))
        .addStringOption(o => o.setName('nome_personagem').setDescription('Novo nome do personagem'))
        .addStringOption(o => o.setName('roblox').setDescription('Novo usuário do Roblox'))
    ),

  new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('Gerencia tickets de atendimento.')
    .addSubcommand(sub =>
      sub.setName('adicionar')
        .setDescription('Adiciona um usuário ao ticket atual.')
        .addUserOption(o => o.setName('usuario').setDescription('Usuário').setRequired(true))
    )
    .addSubcommand(sub =>
      sub.setName('fechar')
        .setDescription('Fecha o ticket atual e salva o transcript.')
    ),

  new SlashCommandBuilder()
    .setName('solicitacao')
    .setDescription('Gerencia solicitações de ingresso em corporações.')
    .addSubcommand(sub =>
      sub.setName('consultar')
        .setDescription('Consulta uma solicitação pelo protocolo.')
        .addStringOption(o => o.setName('protocolo').setDescription('Protocolo').setRequired(true))
    )
    .addSubcommand(sub =>
      sub.setName('aprovar')
        .setDescription('Aprova uma solicitação pelo protocolo.')
        .addStringOption(o => o.setName('protocolo').setDescription('Protocolo').setRequired(true))
    )
    .addSubcommand(sub =>
      sub.setName('recusar')
        .setDescription('Recusa uma solicitação pelo protocolo.')
        .addStringOption(o => o.setName('protocolo').setDescription('Protocolo').setRequired(true))
        .addStringOption(o => o.setName('motivo').setDescription('Justificativa da recusa').setRequired(true))
    )
].map(c => c.toJSON());

module.exports = commands;
