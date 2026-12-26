
module.exports = {
  roles: [
    // ADMINISTRAÇÃO GERAL
    { name: '👑 Dono do Jogo' },
    { name: '🏛️ Secretário de Segurança Pública' },
    { name: '⚙️ Administrador Geral' },
    { name: '🛡️ Moderador Geral' },
    { name: '⭐ Influenciador' },
    { name: '👤 Cidadão' },

    // POLÍCIA MILITAR DE MINAS GERAIS
    { name: '🚔 PMMG | Coronel' },
    { name: '🚔 PMMG | Tenente-Coronel' },
    { name: '🚔 PMMG | Major' },
    { name: '🚔 PMMG | Capitão' },
    { name: '🚔 PMMG | 1º Tenente' },
    { name: '🚔 PMMG | 2º Tenente' },
    { name: '🚔 PMMG | Aspirante a Oficial' },
    { name: '🚔 PMMG | Subtenente' },
    { name: '🚔 PMMG | 1º Sargento' },
    { name: '🚔 PMMG | 2º Sargento' },
    { name: '🚔 PMMG | 3º Sargento' },
    { name: '🚔 PMMG | Cabo' },
    { name: '🚔 PMMG | Soldado 1ª Classe' },
    { name: '🚔 PMMG | Soldado 2ª Classe' },

    // POLÍCIA RODOVIÁRIA FEDERAL
    { name: '🚨 PRF | Diretor-Geral' },
    { name: '🚨 PRF | Diretor Executivo' },
    { name: '🚨 PRF | Diretor de Operações' },
    { name: '🚨 PRF | Superintendente Regional' },
    { name: '🚨 PRF | Chefe de Delegacia' },
    { name: '🚨 PRF | Inspetor' },
    { name: '🚨 PRF | Classe Especial' },
    { name: '🚨 PRF | Primeira Classe' },
    { name: '🚨 PRF | Segunda Classe' },
    { name: '🚨 PRF | Terceira Classe' },

    // EXÉRCITO BRASILEIRO
    { name: '🪖 EB | General de Exército' },
    { name: '🪖 EB | General de Divisão' },
    { name: '🪖 EB | General de Brigada' },
    { name: '🪖 EB | Coronel' },
    { name: '🪖 EB | Tenente-Coronel' },
    { name: '🪖 EB | Major' },
    { name: '🪖 EB | Capitão' },
    { name: '🪖 EB | 1º Tenente' },
    { name: '🪖 EB | 2º Tenente' },
    { name: '🪖 EB | Aspirante a Oficial' },
    { name: '🪖 EB | Subtenente' },
    { name: '🪖 EB | 1º Sargento' },
    { name: '🪖 EB | 2º Sargento' },
    { name: '🪖 EB | 3º Sargento' },
    { name: '🪖 EB | Cabo' },
    { name: '🪖 EB | Soldado' }
  ],

  categories: [
    {
      name: '📌 CENTRAL DE INFORMAÇÕES',
      channels: [
        '📢・avisos',
        '📜・regras',
        '🏙️・sobre-bh-city',
        '📅・novidades'
      ]
    },
    {
      name: '👋 CENTRAL DE ENTRADA',
      channels: [
        '👋・boas-vindas',
        '📝・iniciar-cadastro',
        '📋・acompanhar-cadastro',
        '❓・ajuda'
      ]
    },
    {
      name: '💬 COMUNIDADE',
      channels: [
        '💬・chat-geral',
        '📸・mídia',
        '🤝・parcerias',
        '📊・enquetes',
        '🎮・informações-do-jogo'
      ]
    },
    {
      name: '⭐ CENTRAL DE INFLUENCIADORES',
      channels: [
        '📢・anúncios-influencers',
        '📝・candidatura-influencer',
        '📈・ranking-de-indicações',
        '🏆・destaques'
      ]
    },
    {
      name: '🎫 ATENDIMENTO',
      channels: [
        '🎫・abrir-atendimento',
        '📋・informações-tickets'
      ]
    },
    {
      name: '⚙️ ADMINISTRAÇÃO',
      channels: [
        '💬・chat-staff',
        '📥・fila-de-cadastros',
        '📥・fila-de-influencers',
        '📋・decisões-administrativas',
        '📊・relatórios',
        '📜・logs-do-servidor',
        '🔐・painel-administrativo',
        '🎟️・painel-de-códigos'
      ]
    },
    {
      name: '🚔 POLÍCIA MILITAR - PMMG',
      channels: [
        '📢・comunicados-pmmg',
        '💬・chat-pmmg',
        '📋・ordens-de-serviço',
        '🎖️・estado-maior',
        '📡・copom',
        '🚔・patrulhamento',
        '🔊・rádio-pmmg',
        '🔒・alto-comando-pmmg'
      ]
    },
    {
      name: '🚨 POLÍCIA RODOVIÁRIA FEDERAL',
      channels: [
        '📢・comunicados-prf',
        '💬・chat-prf',
        '📋・ordens-de-serviço-prf',
        '🎖️・comando-prf',
        '🚨・operações-prf',
        '🔊・rádio-prf'
      ]
    },
    {
      name: '🪖 EXÉRCITO BRASILEIRO',
      channels: [
        '📢・comunicados-eb',
        '💬・chat-eb',
        '📋・ordens-de-serviço-eb',
        '🎖️・comando-eb',
        '🪖・operações-eb',
        '🔊・rádio-eb'
      ]
    },
    {
      name: '⚖️ CORREGEDORIAS',
      channels: [
        '📨・denúncias-pmmg',
        '📨・denúncias-prf',
        '📨・denúncias-eb',
        '🔒・corregedoria-pmmg',
        '🔒・corregedoria-prf',
        '🔒・corregedoria-eb'
      ]
    }
  ]
};
