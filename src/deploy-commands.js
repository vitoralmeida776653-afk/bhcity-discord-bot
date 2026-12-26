require('dotenv').config();
const { REST, Routes, SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const commands = [
 new SlashCommandBuilder().setName('configurar').setDescription('Cria/atualiza os paineis do BH CITY').setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
 new SlashCommandBuilder().setName('painel').setDescription('Republica os paineis do BH CITY').setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
 new SlashCommandBuilder().setName('ping').setDescription('Verifica se o bot esta online')
].map(x=>x.toJSON());
(async()=>{const {DISCORD_TOKEN,CLIENT_ID,GUILD_ID}=process.env;if(!DISCORD_TOKEN||!CLIENT_ID||!GUILD_ID)throw new Error('Configure DISCORD_TOKEN, CLIENT_ID e GUILD_ID no Railway.');const rest=new REST({version:'10'}).setToken(DISCORD_TOKEN);await rest.put(Routes.applicationGuildCommands(CLIENT_ID,GUILD_ID),{body:commands});console.log('Comandos registrados.');})().catch(e=>{console.error(e);process.exit(1)});
