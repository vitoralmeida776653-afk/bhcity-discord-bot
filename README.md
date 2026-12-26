# 🔺 BH CITY — Bot e estrutura inicial do Discord

Este projeto entrega um bot inicial em **Node.js + discord.js v14** para estruturar o servidor, publicar um painel de atendimento, abrir tickets privados, receber solicitações de cargo/influenciador e registrar decisões da equipe.

> **Importante:** o bot não consegue criar/administrar um servidor sem ser convidado. Ele cria a estrutura dentro de um servidor já existente. A configuração de cargos de jogo, gamepasses e Roblox é externa: este pacote registra a solicitação e aplica cargos do Discord. Integração automática com Roblox exige API/serviço próprio e credenciais adicionais.

## Versão 2.0 — cadastro obrigatório

- Ao entrar, o bot aplica `🔒 Não Verificado` (requer **Server Members Intent** ativado no Developer Portal e `GuildMembers` no código).
- O canal `📝・CADASTRO / 📝・fazer-cadastro` permanece visível para todos; o botão abre formulário com usuário Roblox, personagem e confirmação de leitura das regras.
- Ao concluir, o bot remove `🔒 Não Verificado`, concede `👤 Membro` e libera as categorias de comunidade, informações e atendimento.
- O bot registra a conclusão no canal privado `📦・cargos-para-setar`.
- `/configurar` é aditivo: cria o que estiver faltando e não apaga canais, categorias ou cargos existentes.

**Atenção para membros que já estavam no servidor:** após a atualização, eles precisarão fazer o cadastro para receber `👤 Membro`. Não remova cargos manualmente em massa.

## O que está incluído

- `/configurar`: cria cargos-base, categorias compactas, canais públicos e áreas privadas por corporação.
- `/painel`: publica o painel com a logo enviada, botões para atendimento, solicitar cargo, influenciador, apoio e sugestão.
- `/fechar-ticket`: fecha um ticket.
- Tickets privados para solicitante e equipe.
- Formulários de cargo com usuário Roblox, personagem, experiência, biografia RP e motivação.
- Formulário de influenciador com redes sociais, seguidores, portfólio e projeto.
- Menu administrativo com botões de aprovar/reprovar e justificativa de reprovação.
- Canal `👑・GESTÃO DO JOGO / 📦・cargos-para-setar`, inicialmente visível apenas ao cargo **Dono do Jogo**, com registro das aprovações.
- Áreas de corporação com chat e voz; Estado-Maior limitado aos cargos seniores definidos no arquivo `src/config.js`.
- Secretário de Segurança Pública recebe acesso às áreas das corporações, sem ser colocado acima das hierarquias internas.

## Antes de começar: segurança

1. **Nunca envie seu token do bot para ninguém**, nem o coloque em prints, mensagens ou repositórios públicos.
2. Ative autenticação em dois fatores na sua conta Discord.
3. Crie o bot no Discord Developer Portal e copie o token apenas para o arquivo `.env` no seu computador/host.
4. Convide o bot com os escopos `bot` e `applications.commands` e permissões mínimas necessárias: Manage Roles, Manage Channels, View Channels, Send Messages, Read Message History, Embed Links, Attach Files, Manage Messages. Para canais de voz, View Channels/Connect/Speak.
5. No servidor, arraste o cargo do bot para **acima de todos os cargos que ele precisa conceder**, mas mantenha-o abaixo dos cargos de administração/dono. O Discord impede o bot de conceder cargos acima do cargo dele.
6. Não dê `Administrator` ao bot. O cargo **Dono do Jogo** deve ser atribuído manualmente pelo proprietário do servidor. Não use o bot para distribuir cargos de administração.

## Passo a passo de instalação

### 1. Criar a aplicação e o bot

1. Entre em https://discord.com/developers/applications e faça login.
2. Clique em **New Application**, dê o nome `BH City Bot` e confirme.
3. Abra **Bot** no menu lateral e clique em **Add Bot**.
4. Em **Reset Token** (ou View Token), copie o token. Guarde-o em local privado. Se vazar, gere outro imediatamente.
5. Em **Bot → Privileged Gateway Intents**, ative **Server Members Intent** (obrigatório para detectar novos membros e aplicar o cargo `🔒 Não Verificado`).
6. Em **General Information**, copie o **Application ID**. Ele será o `CLIENT_ID`.
7. Ative o modo desenvolvedor no Discord: Configurações → Avançado → Modo desenvolvedor. Clique com o botão direito no ícone do servidor → **Copiar ID**. Esse será o `GUILD_ID`.

### 2. Convidar o bot

1. No Developer Portal, abra **OAuth2 → URL Generator**.
2. Marque `bot` e `applications.commands`.
3. Em permissões, selecione apenas as permissões descritas na seção de segurança acima.
4. Abra o link gerado, escolha seu servidor e autorize.
5. No Discord, vá em Configurações do servidor → Cargos e mova o cargo do bot para acima dos cargos de corporação que ele aplicará.

### 3. Rodar no computador pela primeira vez

Instale Node.js 20 ou superior: https://nodejs.org/

Extraia o ZIP. Abra a pasta `bhcity-discord-bot` no terminal e execute:

```bash
npm install
```

Copie `.env.example` para `.env` e preencha:

```env
DISCORD_TOKEN=TOKEN_SECRETO_DO_BOT
CLIENT_ID=ID_DA_APLICACAO
GUILD_ID=ID_DO_SERVIDOR
```

No terminal:

```bash
npm run deploy
npm start
```

Deixe o processo rodando. No Discord, use `/configurar` uma vez (como administrador) e depois `/painel` no canal onde deseja publicar o painel.

### 4. Personalizar hierarquias e canais

Edite `src/config.js` antes de usar `/configurar`. A lista é uma **estrutura de cargos para roleplay**, não uma declaração de equivalência funcional com as instituições reais. A PRF e a Polícia Civil, por exemplo, possuem estruturas de carreira diferentes de uma hierarquia militar. Ajuste nomes, patentes e critérios ao regulamento fictício do seu servidor.

O Discord permite no máximo 25 opções por menu de seleção. A versão inicial mostra os primeiros 25 cargos cadastrados no seletor; se quiser incluir mais opções, recomendo dividir o seletor por corporação em uma próxima versão.

### 5. Requisitos sugeridos para análise

**Solicitação de cargo policial/militar:** usuário Roblox, nome do personagem, experiência de RP, biografia narrativa e motivação. Critérios sugeridos: conhecer as regras, manter postura respeitosa, demonstrar experiência compatível com o cargo e apresentar uma história coerente. Cargos de comando devem exigir avaliação mais rigorosa e vagas disponíveis.

**Influenciador oficial:** meta de referência de 100 seguidores em pelo menos uma rede, perfil público, conteúdo próprio e regular, boa conduta e proposta de divulgação. Abaixo de 100 seguidores, a equipe pode avaliar um projeto consistente ou potencial de contribuição. Não prometa gamepasses automaticamente: confirme a parceria e os benefícios antes de concedê-los.

**Privacidade:** este bot não solicita nome civil completo nem idade exata. Para um servidor de jogo, usuário Roblox, personagem e links de trabalho normalmente bastam. Não peça documentos, endereço, telefone ou dados pessoais sensíveis.

## Hospedagem no Railway

Este pacote inclui `railway.json` e o guia `RAILWAY-INSTALACAO.md`. No Railway, conecte o repositório GitHub, configure `DISCORD_TOKEN`, `CLIENT_ID` e `GUILD_ID` em **Variables** e faça o deploy. O comando `npm start` registra os comandos de barra e inicia o bot automaticamente. Não configure uma porta ou domínio: trata-se de um serviço contínuo, não de um site.

## Limitações conhecidas desta versão

- A aprovação aplica automaticamente o cargo do Discord correspondente quando o nome solicitado coincide com um cargo existente. Para Influenciador, o cargo deve ser aplicado manualmente pela equipe ou adicionado ao fluxo em `src/bot.js`.
- A aba `cargos-para-setar` registra a decisão e o pedido, mas não conversa com o Roblox nem concede gamepasses dentro do jogo.
- O seletor divide a escolha em duas etapas (corporação e cargo) para respeitar o limite de 25 opções por menu do Discord.
- Execute `/configurar` somente depois de revisar `src/config.js`. A estrutura não remove canais ou cargos antigos.
- Teste tudo em um servidor privado de testes antes de abrir ao público.

## Atualização 1.1 — Alto Comando e Corregedoria

A estrutura também cria:

- Categorias privadas `⭐・ALTO-COMANDO-*` por organização. Na configuração inicial, PMMG e CBMMG: Coronel+; EB: Coronel+; PRF: Superintendência; PCMG: Chefia. Os índices podem ser ajustados em `src/config.js`.
- Cargo próprio de corregedor por organização: `⚖️ Corregedor PMMG`, `⚖️ Corregedor PRF`, `⚖️ Corregedor EB`, `⚖️ Corregedor PCMG` e `⚖️ Corregedor CBMMG`.
- Categoria privada de corregedoria para cada organização, com canais de denúncias e registros. O acesso é restrito ao corregedor da organização e ao comandante/diretor configurado; o bot também precisa de acesso técnico para criar e operar os canais.
- Botão `⚖️ Denunciar` no painel. A pessoa escolhe a organização, preenche o formulário e recebe um canal privado onde pode anexar provas. O canal só fica visível ao denunciante e aos cargos autorizados daquela organização.
- `ESTRUTURA-DO-SERVIDOR.md` contém o mapa visual das categorias e as regras de acesso.

**Atenção:** esta é uma estrutura de roleplay. Os nomes de comando/direção e índices de Alto Comando estão configurados para o modelo inicial do BH City e devem ser revisados pela administração. O proprietário real do servidor Discord mantém os poderes próprios de proprietário. Para aplicar novas permissões em canais/categorias já existentes, revise manualmente as permissões no Discord ou remova apenas as categorias de teste e execute `/configurar` novamente. O comando não apaga canais antigos.

A logo em `assets/bhcity-logo.jpeg` é exatamente o arquivo original enviado pelo usuário; não foi redesenhada nem substituída.


## Atualização e segurança
- Não compartilhe `DISCORD_TOKEN` e mantenha-o somente nas variáveis privadas do Railway.
- O bot não apaga automaticamente canais/cargos: isso evita perda acidental de dados.
- O cargo do bot deve ficar acima de `🔒 Não Verificado`, `👤 Membro` e dos cargos que ele concede, mas abaixo dos cargos administrativos.
- O cadastro é um fluxo de entrada simples. Não coleta nome civil, documentos, telefone ou endereço.
- Para liberar a comunidade, o bot precisa de `Manage Roles`, `Manage Channels`, `View Channels`, `Send Messages`, `Read Message History`, `Embed Links` e `Use Application Commands`.
