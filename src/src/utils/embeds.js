const { EmbedBuilder } = require('discord.js');
const config = require('../config');

function baseEmbed(title, description, color = config.colors.gold) {
  return new EmbedBuilder()
    .setColor(color)
    .setTitle(title)
    .setDescription(description || null)
    .setFooter({ text: config.brand.footer })
    .setTimestamp();
}

function successEmbed(title, description) {
  return baseEmbed(`✅ ${title}`, description, config.colors.success);
}

function errorEmbed(title, description) {
  return baseEmbed(`❌ ${title}`, description, config.colors.danger);
}

function infoEmbed(title, description) {
  return baseEmbed(`📌 ${title}`, description, config.colors.darkBlue);
}

function generateProtocol(prefix = 'BH') {
  const rnd = Math.floor(100000 + Math.random() * 900000);
  const ts = Date.now().toString().slice(-4);
  return `${prefix}-${ts}${rnd}`;
}

module.exports = { baseEmbed, successEmbed, errorEmbed, infoEmbed, generateProtocol };
