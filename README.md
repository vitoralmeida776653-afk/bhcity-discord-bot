# BH CITY BOT 3.0.0

Bot Discord para BH CITY RP, feito em discord.js v14 e Node 20+.

## Recursos incluídos
- `/configurar`: cria ou atualiza categorias, canais, cargos e painéis. É idempotente: atualiza painéis existentes em vez de publicar cópias.
- Cadastro por botão e formulário; ao concluir, atribui `👤 Cidadão` e remove `🔒 Não Verificado`.
- Tickets privados de suporte, dúvidas e denúncia, com botão para encerrar.
- Formulário de denúncia encaminhado ao canal privado da corregedoria.
- Gestão administrativa de cargos de corporação via `/corporacao adicionar` e `/corporacao remover`.
- Registro de códigos de influenciador via `/influenciador registrar`.
- Logs e `/relatorio`.

## Instalação
1. Envie o conteúdo desta pasta para a raiz do repositório GitHub, preservando `src/`.
2. No Railway, configure `DISCORD_TOKEN`, `CLIENT_ID` e `GUILD_ID` como variáveis. Não coloque o token no GitHub.
3. Deploy usando Node 20 ou superior. O `prestart` registra automaticamente os comandos slash.
4. No Discord Developer Portal > Bot, habilite **Server Members Intent**.
5. Convide o bot com os escopos `bot` e `applications.commands`, permissões de gerenciar cargos/canais, ver canais, enviar mensagens, ler histórico e gerenciar mensagens/canais.
6. Dê ao cargo do bot uma posição acima dos cargos que ele precisa atribuir/remover.
7. No Discord, execute `/configurar` como administrador.

## Importante
- O bot não apaga canais, categorias nem cargos existentes.
- Os cargos da equipe reconhecidos por padrão são os nomes listados em `src/config.js`.
- Para acesso restrito funcionar, o bot precisa ter permissão de gerenciar canais/cargos e seu cargo deve estar acima dos cargos que administra.
- O armazenamento de contadores/códigos usa JSON local. Em Railway, configure um Volume em `/data` e `DATA_DIR=/data` para persistir entre deploys. Sem volume, os dados locais podem ser perdidos em recriações do container.
- A estrutura inicial é criada sem apagar conteúdo preexistente. Revise as permissões e teste com uma conta comum antes de abrir o servidor.
