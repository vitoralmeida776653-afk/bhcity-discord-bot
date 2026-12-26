# 🔺 BH CITY — mapa visual do servidor

Abaixo está a organização que o comando `/configurar` cria. As categorias do Discord são recolhíveis pelo usuário, então a lista fica compacta.

```text
🔺 BH CITY | COMUNIDADE
├─ 📝 CADASTRO
│  └─ 📝・fazer-cadastro [visível a todos; formulário obrigatório]
├─ 📌 INFORMAÇÕES
│  ├─ 📜・regras
│  └─ 🗺️・sobre-o-bh-city
├─ 💬 COMUNIDADE
│  ├─ 💬・chat-geral
│  ├─ 📢・anúncios
│  └─ 💡・sugestões
├─ 🎫 ATENDIMENTO
│  ├─ 🎟️・abrir-atendimento
│  ├─ ⚖️・denunciar-a-corregedoria
│  └─ 🧭・como-denunciar
├─ 🚔・PMMG                 [somente integrantes PMMG + gestão autorizada]
│  ├─ 💬・chat-pmmg
│  ├─ 🎙️・copom-pmmg
│  └─ 🏛️・estado-maior-pmmg [Major+ na configuração inicial]
├─ ⭐・ALTO-COMANDO-PMMG     [Coronel+]
│  └─ ⭐・alto-comando-pmmg
├─ ⚖️・CORREGEDORIA-PMMG     [Corregedor PMMG + Coronel PMMG]
│  ├─ 📥・denuncias-pmmg
│  └─ 🗂️・registros-pmmg
├─ 🚨・PRF                  [somente integrantes PRF + gestão autorizada]
│  ├─ 💬・chat-prf
│  ├─ 🎙️・copom-prf
│  └─ 🏛️・estado-maior-prf
├─ ⭐・ALTO-COMANDO-PRF      [Superintendência]
├─ ⚖️・CORREGEDORIA-PRF      [Corregedor PRF + Superintendência]
├─ 🪖・EB                   [somente integrantes EB + gestão autorizada]
├─ ⭐・ALTO-COMANDO-EB       [Coronel+]
├─ ⚖️・CORREGEDORIA-EB       [Corregedor EB + General EB]
├─ 🕵️・PCMG                [somente integrantes PCMG + gestão autorizada]
├─ ⭐・ALTO-COMANDO-PCMG     [Chefia]
├─ ⚖️・CORREGEDORIA-PCMG     [Corregedor PCMG + Chefia]
├─ 🚒・CBMMG                [somente integrantes CBMMG + gestão autorizada]
├─ ⭐・ALTO-COMANDO-CBMMG    [Coronel+]
├─ ⚖️・CORREGEDORIA-CBMMG    [Corregedor CBMMG + Coronel CBMMG]
├─ 🔒 TICKETS               [canais privados criados pelo bot]
├─ 🔒 DENÚNCIAS             [canais privados criados pelo bot]
├─ 🛠️ EQUIPE
│  ├─ 🧭・menu-adm
│  └─ 🧾・registro-de-decisoes
└─ 👑 GESTÃO DO JOGO         [somente Dono do Jogo]
   └─ 📦・cargos-para-setar
```

## Cadastro obrigatório (versão 2.0)

- Ao entrar, o bot atribui `🔒 Não Verificado`.
- O membro acessa somente `📝・fazer-cadastro` até concluir o formulário.
- Após informar usuário Roblox, personagem RP e confirmar leitura das regras, recebe `👤 Membro` e perde `🔒 Não Verificado`.
- Comunidade, informações e atendimento ficam disponíveis para `👤 Membro` e equipe.
- Áreas das corporações continuam restritas aos cargos da respectiva corporação.

## Regras de acesso importantes

- **Alto Comando:** canal privado por organização. Na configuração inicial, o índice de acesso foi definido para Coronel+ na PMMG/CBMMG, Superintendência na PRF, Coronel+ no EB e Chefia na PCMG. Ajuste em `src/config.js` se o seu RP usar outra regra.
- **Corregedoria:** cada organização tem seu próprio cargo `⚖️ Corregedor ...`. O canal e os tickets de denúncia são acessíveis ao denunciante, ao corregedor daquela organização e ao comandante/diretor indicado em `commander`. Não há acesso cruzado entre corporações. O dono real do servidor sempre mantém os poderes inerentes à propriedade do Discord.
- **Secretário de Segurança Pública:** mantém acesso às áreas operacionais gerais das corporações, mas não recebe acesso automático às denúncias sigilosas.
- **Dono do Jogo:** canal `cargos-para-setar` exclusivo pelo sistema de permissões. O proprietário real do servidor Discord continua sendo a autoridade máxima da plataforma.

## Denúncias

O painel `⚖️・Denunciar` permite escolher a organização e preencher o relato, data/local, envolvidos e descrição de provas. O bot cria um canal privado para o denunciante, corregedor e comandante/diretor. O denunciante pode anexar imagens, vídeos ou documentos diretamente no canal depois da abertura.

O canal privado é um meio de recebimento e triagem, não substitui investigação, contraditório, regras de moderação nem avaliação humana. Não incentive o envio de documentos pessoais, endereços ou dados sensíveis; peça apenas informações necessárias ao RP e à análise do caso.

## Limites técnicos

- `/configurar` monta a estrutura dentro de um servidor Discord já criado; bots não conseguem criar um servidor novo em nome do usuário.
- O Discord não oferece uma API para recolher/expandir categorias remotamente por cargo. A permissão de visualizar canais faz a categoria aparecer para quem recebeu o cargo; para os demais, ela fica invisível.
- As patentes e denominações são uma estrutura de roleplay configurável, não uma reprodução oficial completa de carreiras públicas.
- O bot cria canais e cargos, mas não substitui uma equipe humana. Teste permissões em um servidor privado antes de abrir ao público.
