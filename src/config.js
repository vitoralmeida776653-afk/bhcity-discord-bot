// Ajuste nomes e estruturas antes de executar /configurar.
const corporations = [
  {
    key: 'PMMG', name: 'Polícia Militar de Minas Gerais', emoji: '🚔', commander: 'Coronel PMMG', corregedor: '⚖️ Corregedor PMMG', highCommandIndex: 12, ranks: [
      'Soldado PMMG','Cabo PMMG','3º Sargento PMMG','2º Sargento PMMG','1º Sargento PMMG','Subtenente PMMG',
      'Aspirante a Oficial PMMG','2º Tenente PMMG','1º Tenente PMMG','Capitão PMMG','Major PMMG','Tenente-Coronel PMMG','Coronel PMMG'
    ], majorIndex: 10
  },
  {
    key: 'PRF', name: 'Polícia Rodoviária Federal', emoji: '🚨', commander: 'PRF - Superintendência (RP)', corregedor: '⚖️ Corregedor PRF', highCommandIndex: 4, ranks: [
      'PRF - Terceira Classe','PRF - Segunda Classe','PRF - Primeira Classe','PRF - Classe Especial','PRF - Superintendência (RP)'
    ], majorIndex: 4
  },
  {
    key: 'EB', name: 'Exército Brasileiro', emoji: '🪖', commander: 'General EB', corregedor: '⚖️ Corregedor EB', highCommandIndex: 13, ranks: [
      'Recruta EB','Soldado EB','Cabo EB','3º Sargento EB','2º Sargento EB','1º Sargento EB','Subtenente EB',
      'Aspirante EB','2º Tenente EB','1º Tenente EB','Capitão EB','Major EB','Tenente-Coronel EB','Coronel EB','General EB'
    ], majorIndex: 11
  },
  {
    key: 'PCMG', name: 'Polícia Civil de Minas Gerais', emoji: '🕵️', commander: 'Chefia PCMG', corregedor: '⚖️ Corregedor PCMG', highCommandIndex: 5, ranks: [
      'Agente PCMG','Escrivão PCMG','Investigador PCMG','Perito PCMG','Delegado PCMG','Chefia PCMG'
    ], majorIndex: 5
  },
  {
    key: 'CBMMG', name: 'Corpo de Bombeiros Militar de Minas Gerais', emoji: '🚒', commander: 'Coronel CBMMG', corregedor: '⚖️ Corregedor CBMMG', highCommandIndex: 12, ranks: [
      'Soldado CBMMG','Cabo CBMMG','3º Sargento CBMMG','2º Sargento CBMMG','1º Sargento CBMMG','Subtenente CBMMG',
      'Aspirante CBMMG','2º Tenente CBMMG','1º Tenente CBMMG','Capitão CBMMG','Major CBMMG','Tenente-Coronel CBMMG','Coronel CBMMG'
    ], majorIndex: 10
  }
];

const baseRoles = [
  '👑 Dono do Jogo','🤝 Amigo do Dono','🛡️ Administrador','🔧 Admin','🧰 Staff Discord','🧹 Moderador',
  '⭐ Influenciador Oficial','💎 Doador','👤 Membro','📣 Notificações'
];

module.exports = { corporations, baseRoles };
