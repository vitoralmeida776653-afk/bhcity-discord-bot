require('dotenv').config();

module.exports = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  guildId: process.env.GUILD_ID,
  dbPath: process.env.SQLITE_PATH || (process.env.RAILWAY_ENVIRONMENT ? '/data/bhcity.sqlite' : './data/bhcity.sqlite'),
  colors: {
    gold: 0xD4AF37,
    darkBlue: 0x0A192F,
    black: 0x0B0C10,
    success: 0x2ECC71,
    danger: 0xE74C3C,
    warning: 0xF39C12,
    info: 0x3498DB
  },
  brand: {
    name: 'BH CITY RP',
    footer: 'BH CITY RP • Belo Horizonte Roleplay • Sistema Oficial'
  }
};
