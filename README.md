# BH CITY — Bot Discord

Projeto inicial para GitHub + Railway, com Node.js 20+ e discord.js 14.

## Variáveis obrigatórias no Railway
- `DISCORD_TOKEN`: token privado do bot.
- `CLIENT_ID`: Application ID no Discord Developer Portal.
- `GUILD_ID`: ID do servidor BH CITY.

Nunca publique o token no GitHub nem envie em mensagens. O `.gitignore` já exclui `.env`.

## Estrutura
- `src/bot.js`: bot e comandos.
- `src/config.js`: cargos, categorias e canais.
- `src/deploy-commands.js`: registro dos comandos slash.
- `package.json`: dependências.
- `railway.json`: inicialização no Railway.

## Instalação
1. Envie todos os arquivos para a raiz do repositório GitHub, mantendo a pasta `src`.
2. Conecte o repositório ao Railway.
3. Cadastre as três variáveis acima na aba Variables.
4. Execute uma vez `npm run deploy` para registrar os comandos.
5. O Railway inicia o bot com `npm start`.

Se for usar no computador: `npm install`, depois configure as variáveis em um `.env` local (não envie esse arquivo ao GitHub), e execute `npm run deploy` e `npm start`.

## Comandos
- `/ping`: testa se está online.
- `/configurar`: cria cargos e canais definidos em `src/config.js`; apenas administradores podem usar.

O bot precisa dos escopos `bot` e `applications.commands`, além das permissões Manage Roles e Manage Channels. Deixe o cargo do bot acima dos cargos que ele criará.
