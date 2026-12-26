# 🚆 BH CITY BOT — Instalação no Railway

Este pacote está preparado para iniciar como um serviço Node.js no Railway.

## 1. Envie os arquivos ao GitHub

1. Extraia este ZIP.
2. Abra a pasta `bhcity-discord-bot`.
3. Envie **o conteúdo dessa pasta** para a raiz do repositório GitHub (não envie um ZIP dentro do repositório).
4. Confira se `package.json`, `railway.json`, `src/` e `assets/` aparecem na página inicial do repositório.

## 2. Crie o serviço no Railway

1. Entre em https://railway.com/ e crie um projeto.
2. Escolha a opção para implantar a partir de um repositório GitHub.
3. Autorize o acesso ao repositório `bhcity-discord-bot` e selecione-o.
4. O Railway detectará o projeto Node.js e instalará as dependências pelo `package.json`.
5. Não configure um domínio ou porta: este bot funciona como serviço contínuo, não como site.

## 3. Configure as variáveis

No serviço do Railway, abra a área **Variables** e crie estas três variáveis:

- `DISCORD_TOKEN` — token do bot, obtido em Discord Developer Portal → sua aplicação → Bot.
- `CLIENT_ID` — Application ID, em General Information.
- `GUILD_ID` — ID do servidor Discord (ative o Modo desenvolvedor no Discord para copiá-lo).

Cole os valores diretamente nos campos de variável do Railway. **Nunca coloque o token no código, no README, em prints ou no GitHub.** Se o token já tiver sido exposto, gere outro no Developer Portal.

## 4. Ative a intenção necessária no Discord

O código utiliza `GuildMembers`. No Discord Developer Portal → sua aplicação → Bot → Privileged Gateway Intents, ative **Server Members Intent** e salve.

Convide o bot ao servidor com os escopos `bot` e `applications.commands`. Conceda somente as permissões necessárias e posicione o cargo do bot acima dos cargos que ele precisará atribuir, mas abaixo dos cargos administrativos.

## 5. Inicie e confira

Depois de salvar as variáveis, faça o deploy/redeploy no Railway. O comando `npm start` executa automaticamente `npm run deploy` antes de iniciar o bot; assim, os comandos de barra são registrados no servidor indicado por `GUILD_ID` a cada inicialização.

Nos logs, procure uma mensagem semelhante a `BH City Bot conectado como ...`. Se aparecer erro, abra os logs e confira se as três variáveis estão preenchidas e se o Server Members Intent está ativado.

Quando estiver online, teste primeiro em um servidor privado. Use `/configurar` uma única vez, revise a estrutura criada e depois use `/painel` no canal desejado.

## Observações

- O Railway pode ter custos e limites de uso conforme o plano e o consumo. Confira os valores atuais antes de ativar qualquer plano pago.
- Não é necessário configurar `PORT`, pois o bot não abre servidor HTTP.
- O script `prestart` registra os comandos de barra automaticamente antes de cada inicialização. Se o serviço reiniciar, isso pode gerar uma nova chamada de registro de comandos, mas não duplica os comandos do servidor.
- A logo e os arquivos originais do projeto foram preservados.
