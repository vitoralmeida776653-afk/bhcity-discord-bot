const { PermissionFlagsBits } = require('discord.js');
const { getDb } = require('../database/db');
const { CORPORATIONS } = require('../data/hierarchies');

const GLOBAL_ADMIN_NAMES = [
  '👑 Dono do Jogo',
  '🏛️ Secretário de Segurança Pública',
  '⚙️ Administrador Geral'
];

const CORREGEDORIA_NAMES = [
  '⚖️ Corregedor-Geral',
  '🏛️ Corregedor-Adjunto',
  '🔎 Corregedor',
  '📋 Auxiliar da Corregedoria'
];

function isGlobalAdmin(member) {
  if (!member) return false;
  if (member.permissions.has(PermissionFlagsBits.Administrator)) return true;
  if (member.id === member.guild.ownerId) return true;
  return member.roles.cache.some(r => GLOBAL_ADMIN_NAMES.includes(r.name));
}

function isModerator(member) {
  if (isGlobalAdmin(member)) return true;
  return member.roles.cache.some(r => r.name === '🛡️ Moderador Geral');
}

function isCorregedoria(member) {
  if (isGlobalAdmin(member)) return true;
  return member.roles.cache.some(r => CORREGEDORIA_NAMES.includes(r.name));
}

async function getMemberCorpRecord(userId, corporationId) {
  const db = await getDb();
  return db.get(
    `SELECT * FROM corp_members WHERE user_id = ? AND corporation = ?`,
    [userId, corporationId]
  );
}

/**
 * Regra 19: Autorização estrita por instituição.
 * Patentes de uma corporação NÃO concedem autoridade sobre outra.
 */
async function canManageCorporationMember(actorMember, corporationId, targetUserId = null, newRankLevel = null) {
  if (!CORPORATIONS[corporationId]) {
    return { allowed: false, reason: 'Corporação inválida.' };
  }

  // Bloqueio de auto-promoção/auto-alteração para não-donos
  if (targetUserId && actorMember.id === targetUserId && actorMember.id !== actorMember.guild.ownerId) {
    return { allowed: false, reason: 'Você não pode alterar a própria patente.' };
  }

  // Administradores globais expressamente autorizados
  if (isGlobalAdmin(actorMember)) {
    return { allowed: true, global: true, actorLevel: 999 };
  }

  const actorRecord = await getMemberCorpRecord(actorMember.id, corporationId);
  if (!actorRecord) {
    return {
      allowed: false,
      reason: 'Você não possui autorização para executar esta ação nesta instituição.'
    };
  }

  // Precisa ter nível mínimo de comando (>= 70) na própria instituição
  if (actorRecord.rank_level < 70) {
    return {
      allowed: false,
      reason: 'Sua patente nesta instituição não possui permissão de comando.'
    };
  }

  if (targetUserId) {
    const targetRecord = await getMemberCorpRecord(targetUserId, corporationId);
    if (targetRecord && targetRecord.rank_level >= actorRecord.rank_level) {
      return {
        allowed: false,
        reason: 'Você não pode alterar um integrante de nível igual ou superior ao seu nesta instituição.'
      };
    }
  }

  if (newRankLevel !== null && newRankLevel >= actorRecord.rank_level) {
    return {
      allowed: false,
      reason: 'Você não pode promover alguém para uma patente igual ou superior à sua.'
    };
  }

  return { allowed: true, global: false, actorLevel: actorRecord.rank_level };
}

async function logEvent(guild, category, actorId, targetId, details) {
  const db = await getDb();
  await db.run(
    `INSERT INTO logs (category, actor_id, target_id, details) VALUES (?, ?, ?, ?)`,
    [category, actorId || null, targetId || null, details]
  );

  const logChannel = guild.channels.cache.find(c => c.name === '📚・logs-bot');
  if (logChannel) {
    await logChannel.send({
      content: `**[${category}]** <t:${Math.floor(Date.now() / 1000)}:F>\n${actorId ? `Responsável: <@${actorId}> | ` : ''}${targetId ? `Alvo: <@${targetId}>\n` : '\n'}${details}`
    }).catch(() => {});
  }
}

module.exports = {
  GLOBAL_ADMIN_NAMES,
  CORREGEDORIA_NAMES,
  isGlobalAdmin,
  isModerator,
  isCorregedoria,
  getMemberCorpRecord,
  canManageCorporationMember,
  logEvent
};
