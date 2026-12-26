'use strict';
module.exports = {
  roles: { member: '👤 Cidadão', unverified: '🔒 Não Verificado', staff: ['👑 Dono do Jogo','🏛️ Secretário de Segurança Pública','⚙️ Administrador Geral','🛡️ Moderador Geral'], corps: ['PMMG','PRF','Exército Brasileiro','PCMG','CBMMG'] },
  categories: { public: '🏙️・BH CITY', staff: '🔐・ADMINISTRAÇÃO', tickets: '🎫・ATENDIMENTOS', corps: '🏛️・CORPORAÇÕES' },
  channels: { welcome: '👋・entrada', tickets: '🎟️・abrir-atendimento', reports: '⚖️・corregedoria', registrations: '📋・cadastros', logs: '📚・logs-bot', influencer: '📣・influenciadores' },
  panels: {
    tickets: { title: 'Central de Atendimento — BH CITY', description: 'Selecione abaixo para abrir um atendimento privado com a equipe.' },
    register: { title: 'Cadastro de cidadão — BH CITY', description: 'Preencha o formulário para liberar automaticamente o acesso à comunidade.' },
    reports: { title: 'Corregedoria — BH CITY', description: 'Registre uma denúncia de forma reservada. As informações serão encaminhadas à equipe responsável.' }
  }
};
