// Hierarquias independentes do BH CITY RP (Roleplay - não representam autoridade real)

const GLOBAL_ADMIN_ROLES = [
  { name: '👑 Dono do Jogo', color: 0xD4AF37, hoist: true, level: 100, permissions: ['Administrator'] },
  { name: '🏛️ Secretário de Segurança Pública', color: 0x1B3B6F, hoist: true, level: 90, permissions: ['ManageGuild', 'ManageRoles', 'ManageChannels', 'KickMembers', 'BanMembers'] },
  { name: '⚙️ Administrador Geral', color: 0x0A192F, hoist: true, level: 80, permissions: ['ManageGuild', 'ManageRoles', 'ManageChannels', 'ModerateMembers'] },
  { name: '🛡️ Moderador Geral', color: 0x2C3E50, hoist: true, level: 60, permissions: ['ModerateMembers', 'ManageMessages'] },
  { name: '👤 Cidadão', color: 0x2ECC71, hoist: true, level: 10 },
  { name: '🔒 Não Verificado', color: 0x7F8C8D, hoist: true, level: 0 }
];

const CORREGEDORIA_ROLES = [
  { name: '⚖️ Corregedor-Geral', color: 0x8E44AD, hoist: true, level: 90 },
  { name: '🏛️ Corregedor-Adjunto', color: 0x9B59B6, hoist: true, level: 80 },
  { name: '🔎 Corregedor', color: 0xA569BD, hoist: true, level: 60 },
  { name: '📋 Auxiliar da Corregedoria', color: 0xBB8FCE, hoist: true, level: 40 }
];

const INFLUENCER_ROLES = [
  { name: '👑 Diretor de Influenciadores', color: 0xF1C40F, hoist: true, level: 90 },
  { name: '🏛️ Coordenador de Influenciadores', color: 0xF39C12, hoist: true, level: 75 },
  { name: '🏆 Influenciador Destaque', color: 0xE67E22, hoist: true, level: 50 },
  { name: '⭐ Influenciador Oficial', color: 0xD4AF37, hoist: true, level: 40 },
  { name: '🎬 Criador de Conteúdo', color: 0xF7DC6F, hoist: false, level: 25 },
  { name: '📝 Candidato a Influenciador', color: 0xBDC3C7, hoist: false, level: 10 },
  { name: '⭐ Influenciador', color: 0xD4AF37, hoist: false, level: 30 }
];

const CORPORATIONS = {
  PMMG: {
    id: 'PMMG',
    emoji: '🚔',
    name: 'Polícia Militar de Minas Gerais — PMMG',
    mainRole: '🚔 PMMG',
    color: 0x8B7355,
    ranks: [
      { name: '⭐ Coronel (PMMG)', level: 100, category: 'Oficiais' },
      { name: '⭐ Tenente-Coronel (PMMG)', level: 95, category: 'Oficiais' },
      { name: '⭐ Major (PMMG)', level: 90, category: 'Oficiais' },
      { name: '⭐ Capitão (PMMG)', level: 80, category: 'Oficiais' },
      { name: '⭐ 1º Tenente (PMMG)', level: 75, category: 'Oficiais' },
      { name: '⭐ 2º Tenente (PMMG)', level: 70, category: 'Oficiais' },
      { name: '🎖️ Subtenente (PMMG)', level: 60, category: 'Praças' },
      { name: '🎖️ 1º Sargento (PMMG)', level: 55, category: 'Praças' },
      { name: '🎖️ 2º Sargento (PMMG)', level: 50, category: 'Praças' },
      { name: '🎖️ 3º Sargento (PMMG)', level: 45, category: 'Praças' },
      { name: '🎖️ Cabo (PMMG)', level: 35, category: 'Praças' },
      { name: '🎖️ Soldado de 1ª Classe (PMMG)', level: 25, category: 'Praças' },
      { name: '🎖️ Soldado de 2ª Classe (PMMG)', level: 20, category: 'Praças' },
      { name: '🎓 Aluno-Soldado (PMMG)', level: 10, category: 'Praças' }
    ],
    units: [
      '🦅 ROTAM (PMMG)',
      '🚨 GER (PMMG)',
      '🐺 GEPAR (PMMG)',
      '🚁 COMAVE (PMMG)',
      '🏍️ ROCa (PMMG)',
      '🛡️ Força Tática (PMMG)',
      '🎓 Instrutor (PMMG)',
      '📋 Comando da Unidade (PMMG)'
    ]
  },
  PRF: {
    id: 'PRF',
    emoji: '🚓',
    name: 'Polícia Rodoviária Federal — PRF',
    mainRole: '🚓 PRF',
    color: 0x0B3D91,
    ranks: [
      { name: '👑 Diretor-Geral (PRF)', level: 100, category: 'Administrativo e Funcional' },
      { name: '🏛️ Diretor-Executivo (PRF)', level: 95, category: 'Administrativo e Funcional' },
      { name: '⭐ Superintendente (PRF)', level: 90, category: 'Administrativo e Funcional' },
      { name: '⭐ Superintendente-Executivo (PRF)', level: 85, category: 'Administrativo e Funcional' },
      { name: '🎖️ Chefe de Delegacia (PRF)', level: 70, category: 'Administrativo e Funcional' },
      { name: '🎖️ Chefe de Núcleo (PRF)', level: 60, category: 'Administrativo e Funcional' },
      { name: '🎖️ Chefe de Seção (PRF)', level: 50, category: 'Administrativo e Funcional' },
      { name: '🚓 Policial Rodoviário Federal (PRF)', level: 30, category: 'Administrativo e Funcional' },
      { name: '🎓 Policial em Formação (PRF)', level: 10, category: 'Administrativo e Funcional' }
    ],
    units: [
      '🚨 Grupo de Resposta Rápida (PRF)',
      '🛡️ Grupo de Patrulhamento Tático (PRF)',
      '🚁 Operações Aéreas (PRF)',
      '🎓 Instrutor (PRF)',
      '📋 Comando Operacional (PRF)'
    ]
  },
  EB: {
    id: 'EB',
    emoji: '🪖',
    name: 'Exército Brasileiro — EB',
    mainRole: '🪖 Exército Brasileiro',
    color: 0x4B5320,
    ranks: [
      { name: '⭐ General de Exército (EB)', level: 100, category: 'Oficiais-Generais' },
      { name: '⭐ General de Divisão (EB)', level: 96, category: 'Oficiais-Generais' },
      { name: '⭐ General de Brigada (EB)', level: 92, category: 'Oficiais-Generais' },
      { name: '🎖️ Coronel (EB)', level: 85, category: 'Oficiais Superiores' },
      { name: '🎖️ Tenente-Coronel (EB)', level: 80, category: 'Oficiais Superiores' },
      { name: '🎖️ Major (EB)', level: 75, category: 'Oficiais Superiores' },
      { name: '🎖️ Capitão (EB)', level: 68, category: 'Oficiais Intermediários e Subalternos' },
      { name: '🎖️ 1º Tenente (EB)', level: 64, category: 'Oficiais Intermediários e Subalternos' },
      { name: '🎖️ 2º Tenente (EB)', level: 60, category: 'Oficiais Intermediários e Subalternos' },
      { name: '🎓 Aspirante a Oficial (EB)', level: 56, category: 'Oficiais Intermediários e Subalternos' },
      { name: '🎖️ Subtenente (EB)', level: 50, category: 'Praças' },
      { name: '🎖️ 1º Sargento (EB)', level: 45, category: 'Praças' },
      { name: '🎖️ 2º Sargento (EB)', level: 40, category: 'Praças' },
      { name: '🎖️ 3º Sargento (EB)', level: 35, category: 'Praças' },
      { name: '🎖️ Cabo (EB)', level: 25, category: 'Praças' },
      { name: '🎖️ Soldado (EB)', level: 15, category: 'Praças' },
      { name: '🎓 Recruta (EB)', level: 10, category: 'Praças' }
    ],
    units: [
      '🏛️ Comandante (EB)',
      '📋 Subcomandante (EB)',
      '🎓 Instrutor (EB)',
      '🛡️ Estado-Maior (EB)',
      '⚔️ Comando Operacional (EB)'
    ]
  },
  PCMG: {
    id: 'PCMG',
    emoji: '🕵️',
    name: 'Polícia Civil de Minas Gerais — PCMG',
    mainRole: '🕵️ PCMG',
    color: 0x2C3E50,
    ranks: [
      { name: '👑 Chefia da Polícia Civil (PCMG)', level: 100, category: 'Hierarquia Funcional' },
      { name: '🏛️ Chefia-Adjunta (PCMG)', level: 95, category: 'Hierarquia Funcional' },
      { name: '⭐ Delegado-Geral (PCMG)', level: 90, category: 'Hierarquia Funcional' },
      { name: '⭐ Delegado de Departamento (PCMG)', level: 85, category: 'Hierarquia Funcional' },
      { name: '⭐ Delegado Regional (PCMG)', level: 80, category: 'Hierarquia Funcional' },
      { name: '🎖️ Delegado de Polícia (PCMG)', level: 70, category: 'Hierarquia Funcional' },
      { name: '🔎 Investigador de Polícia (PCMG)', level: 50, category: 'Hierarquia Funcional' },
      { name: '🧪 Perito Criminal (PCMG)', level: 50, category: 'Hierarquia Funcional' },
      { name: '🧬 Médico-Legista (PCMG)', level: 50, category: 'Hierarquia Funcional' },
      { name: '📋 Escrivão de Polícia (PCMG)', level: 40, category: 'Hierarquia Funcional' },
      { name: '🎓 Policial em Formação (PCMG)', level: 10, category: 'Hierarquia Funcional' }
    ],
    units: [
      '🕵️ Departamento de Investigação (PCMG)',
      '🔎 Homicídios (PCMG)',
      '🧪 Perícia (PCMG)',
      '📂 Inteligência (PCMG)',
      '🎓 Academia de Polícia (PCMG)',
      '📋 Chefia de Departamento (PCMG)'
    ]
  },
  CBMMG: {
    id: 'CBMMG',
    emoji: '🚒',
    name: 'Corpo de Bombeiros Militar de Minas Gerais — CBMMG',
    mainRole: '🚒 CBMMG',
    color: 0xB22222,
    ranks: [
      { name: '⭐ Coronel (CBMMG)', level: 100, category: 'Oficiais' },
      { name: '⭐ Tenente-Coronel (CBMMG)', level: 95, category: 'Oficiais' },
      { name: '⭐ Major (CBMMG)', level: 90, category: 'Oficiais' },
      { name: '⭐ Capitão (CBMMG)', level: 80, category: 'Oficiais' },
      { name: '⭐ 1º Tenente (CBMMG)', level: 75, category: 'Oficiais' },
      { name: '⭐ 2º Tenente (CBMMG)', level: 70, category: 'Oficiais' },
      { name: '🎖️ Subtenente (CBMMG)', level: 60, category: 'Praças' },
      { name: '🎖️ 1º Sargento (CBMMG)', level: 55, category: 'Praças' },
      { name: '🎖️ 2º Sargento (CBMMG)', level: 50, category: 'Praças' },
      { name: '🎖️ 3º Sargento (CBMMG)', level: 45, category: 'Praças' },
      { name: '🎖️ Cabo (CBMMG)', level: 35, category: 'Praças' },
      { name: '🎖️ Soldado (CBMMG)', level: 20, category: 'Praças' },
      { name: '🎓 Aluno-Soldado (CBMMG)', level: 10, category: 'Praças' }
    ],
    units: [
      '🚒 Comando Operacional (CBMMG)',
      '🚑 Atendimento Pré-Hospitalar (CBMMG)',
      '🧯 Combate a Incêndio (CBMMG)',
      '🛟 Salvamento (CBMMG)',
      '🎓 Instrutor (CBMMG)',
      '📋 Comando da Unidade (CBMMG)'
    ]
  }
};

module.exports = {
  GLOBAL_ADMIN_ROLES,
  CORREGEDORIA_ROLES,
  INFLUENCER_ROLES,
  CORPORATIONS
};
