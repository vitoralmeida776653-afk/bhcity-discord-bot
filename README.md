# BH CITY RP — Bot Oficial do Discord

Bot profissional desenvolvido em **Node.js 20+** e **discord.js v14** para o servidor **BH CITY RP**, pronto para deploy automático no **Railway**.

## 1. Variáveis de ambiente (Railway)
O bot utiliza automaticamente as variáveis já cadastradas:
- `DISCORD_TOKEN`
- `CLIENT_ID`
- `GUILD_ID`

*(Opcional para persistência avançada no Railway)*: Adicione um **Volume** montado em `/data` no seu serviço do Railway. O banco SQLite será salvo automaticamente em `/data/bhcity.sqlite`.

## 2. Como substituir os arquivos no GitHub
1. Extraia o arquivo ZIP no seu computador.
2. Acesse seu repositório no GitHub (branch `main`).
3. Envie os arquivos extraídos substituindo os antigos (mantendo `package.json` na raiz e a pasta `src/`).
4. Faça o commit na branch `main`.
5. O Railway fará o deploy automático e registrará os comandos slash.

## 3. Primeira execução no Discord
No servidor, execute:
`/configurar`

Isso criará automaticamente (sem duplicar e sem apagar nada existente):
- Todos os cargos globais, da Corregedoria, de Influenciadores e hierarquias independentes de PMMG, PRF, Exército Brasileiro, PCMG e CBMMG.
- Todas as categorias e canais com permissões configuradas.
- Todos os painéis interativos (Cadastro, Tickets, Corporações, Corregedoria e Influenciadores).
