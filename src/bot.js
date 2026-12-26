
const {
  Client,
  GatewayIntentBits,
  SlashCommandBuilder,
  REST,
  Routes,
  PermissionFlagsBits,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder
} = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const commands = [
  new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Verifica se o BH CITY está online'),

  new SlashCommandBuilder()
    .setName('configurar')
    .setDescription('Verifica a configuração do BH CITY')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  new SlashCommandBuilder()
    .setName('cadastro')
    .setDescription('Inicia seu cadastro no BH CITY')
];

const STAFF_ROLES = [
  '👑 Dono do Jogo',
  '🏛️ Secretário de Segurança Pública',
  '⚙️ Administrador Geral',
  '🛡️ Moderador Geral'
];

function isStaff(member) {
  if (!member || !member.roles) return false;

  return STAFF_ROLES.some(name =>
    member.roles.cache.some(role => role.name === name)
  );
}

async function findChannel(guild, name) {
  await guild.channels.fetch();

  return guild.channels.cache.find(
    channel => channel.name === name
  );
}

client.once('ready', () => {
  console.log(`🏙️ BH CITY conectado como ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
  try {
    // COMANDOS
    if (interaction.isChatInputCommand()) {

      if (interaction.commandName === 'ping') {
        return interaction.reply({
          content: '🏙️ BH CITY está online!',
          ephemeral: true
        });
      }

      if (interaction.commandName === 'configurar') {
        if (interaction.guild.ownerId !== interaction.user.id) {
          return interaction.reply({
            content: '⛔ Somente o proprietário do servidor pode usar este comando.',
            ephemeral: true
          });
        }

        return interaction.reply({
          content:
            '🏙️ **BH CITY — CONFIGURAÇÃO**\n\n' +
            '✅ O bot está funcionando.\n' +
            '✅ O comando foi registrado.\n' +
            '✅ A estrutura existente do servidor foi preservada.\n\n' +
            '⚠️ A reconstrução automática de canais está desativada nesta versão para evitar exclusões acidentais.',
          ephemeral: true
        });
      }

      if (interaction.commandName === 'cadastro') {
        const button = new ButtonBuilder()
          .setCustomId('cadastro_iniciar')
          .setLabel('Iniciar cadastro')
          .setEmoji('📝')
          .setStyle(ButtonStyle.Primary);

        const row = new ActionRowBuilder().addComponents(button);

        return interaction.reply({
          content:
            '🏙️ **CADASTRO OFICIAL — BH CITY**\n\n' +
            'Clique no botão abaixo para preencher seu cadastro.\n' +
            'A equipe analisará suas respostas e enviará o resultado.',
          components: [row],
          ephemeral: true
        });
      }
    }

    // BOTÃO DE INICIAR CADASTRO
    if (
      interaction.isButton() &&
      interaction.customId === 'cadastro_iniciar'
    ) {
      const modal = new ModalBuilder()
        .setCustomId('cadastro_formulario')
        .setTitle('Cadastro BH CITY');

      const personagem = new TextInputBuilder()
        .setCustomId('personagem')
        .setLabel('Nome do personagem no RP')
        .setStyle(TextInputStyle.Short)
        .setMaxLength(40)
        .setRequired(true);

      const roblox = new TextInputBuilder()
        .setCustomId('roblox')
        .setLabel('Usuário do Roblox')
        .setStyle(TextInputStyle.Short)
        .setMaxLength(40)
        .setRequired(true);

      const experiencia = new TextInputBuilder()
        .setCustomId('experiencia')
        .setLabel('Qual sua experiência com roleplay?')
        .setStyle(TextInputStyle.Paragraph)
        .setMaxLength(500)
        .setRequired(true);

      const apresentacao = new TextInputBuilder()
        .setCustomId('apresentacao')
        .setLabel('Apresente seu personagem')
        .setStyle(TextInputStyle.Paragraph)
        .setMaxLength(500)
        .setRequired(true);

      modal.addComponents(
        new ActionRowBuilder().addComponents(personagem),
        new ActionRowBuilder().addComponents(roblox),
        new ActionRowBuilder().addComponents(experiencia),
        new ActionRowBuilder().addComponents(apresentacao)
      );

      return interaction.showModal(modal);
    }

    // RECEBER FORMULÁRIO
    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'cadastro_formulario'
    ) {
      await interaction.deferReply({ ephemeral: true });

      const queue = await findChannel(
        interaction.guild,
        '📥・fila-de-cadastros'
      );

      if (!queue || !queue.isTextBased() || !queue.messages) {
        return interaction.editReply(
          '❌ A fila de cadastros não foi encontrada. Avise a administração.'
        );
      }

      const personagem = interaction.fields.getTextInputValue('personagem');
      const roblox = interaction.fields.getTextInputValue('roblox');
      const experiencia = interaction.fields.getTextInputValue('experiencia');
      const apresentacao = interaction.fields.getTextInputValue('apresentacao');

      const embed = new EmbedBuilder()
        .setColor(0x3498db)
        .setTitle('📝 NOVO CADASTRO — BH CITY')
        .setDescription('Um novo membro solicitou entrada no servidor.')
        .addFields(
          {
            name: '👤 Usuário Discord',
            value: `${interaction.user.tag} (${interaction.user.id})`
          },
          {
            name: '🎭 Personagem',
            value: personagem
          },
          {
            name: '🎮 Roblox',
            value: roblox
          },
          {
            name: '📚 Experiência em RP',
            value: experiencia
          },
          {
            name: '📋 Apresentação',
            value: apresentacao
          },
          {
            name: '📌 Situação',
            value: 'Aguardando análise'
          }
        )
        .setFooter({
          text: `BH CITY • Cadastro • ID ${interaction.user.id}`
        })
        .setTimestamp();

      const sentMessage = await queue.send({
        embeds: [embed]
      });

      const buttons = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`cadastro_aprovar:${interaction.user.id}:${sentMessage.id}`)
          .setLabel('Aprovar')
          .setEmoji('✅')
          .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
          .setCustomId(`cadastro_reprovar:${interaction.user.id}:${sentMessage.id}`)
          .setLabel('Reprovar')
          .setEmoji('❌')
          .setStyle(ButtonStyle.Danger)
      );

      await sentMessage.edit({
        components: [buttons]
      });

      return interaction.editReply(
        '✅ Seu cadastro foi enviado para análise da administração!'
      );
    }

    // APROVAR CADASTRO
    if (
      interaction.isButton() &&
      interaction.customId.startsWith('cadastro_aprovar:')
    ) {
      if (!isStaff(interaction.member)) {
        return interaction.reply({
          content: '⛔ Você não tem autorização para analisar cadastros.',
          ephemeral: true
        });
      }

      const [, userId, messageId] = interaction.customId.split(':');

      if (!userId || !messageId) {
        return interaction.reply({
          content: '❌ Identificação do cadastro inválida.',
          ephemeral: true
        });
      }

      const member = await interaction.guild.members
        .fetch(userId)
        .catch(() => null);

      if (!member) {
        return interaction.reply({
          content: '❌ Não foi possível encontrar esse membro no servidor.',
          ephemeral: true
        });
      }

      const queue = await findChannel(
        interaction.guild,
        '📥・fila-de-cadastros'
      );

      if (!queue || !queue.isTextBased() || !queue.messages) {
        return interaction.reply({
          content: '❌ Fila de cadastros não encontrada.',
          ephemeral: true
        });
      }

      const target = await queue.messages
        .fetch(messageId)
        .catch(() => null);

      if (!target || !target.embeds[0]) {
        return interaction.reply({
          content: '❌ Cadastro original não encontrado.',
          ephemeral: true
        });
      }

      const currentStatus = target.embeds[0].fields.find(
        field => field.name === '📌 Situação'
      );

      if (!currentStatus || currentStatus.value !== 'Aguardando análise') {
        return interaction.reply({
          content: '⚠️ Este cadastro já foi analisado.',
          ephemeral: true
        });
      }

      const citizenRole = interaction.guild.roles.cache.find(
        role => role.name === '👤 Cidadão'
      );

      if (!citizenRole) {
        return interaction.reply({
          content: '❌ O cargo 👤 Cidadão não foi encontrado.',
          ephemeral: true
        });
      }

      await member.roles.add(citizenRole);

      const embed = EmbedBuilder.from(target.embeds[0])
        .setColor(0x2ecc71)
        .spliceFields(5, 1, {
          name: '📌 Situação',
          value: `✅ Aprovado por ${interaction.user.tag}`
        });

      await target.edit({
        embeds: [embed],
        components: []
      });

      await interaction.reply({
        content: '✅ Cadastro aprovado e cargo de cidadão atribuído.',
        ephemeral: true
      });

      await member.send(
        '🎉 Seu cadastro no **BH CITY** foi aprovado! Você recebeu o cargo de cidadão.'
      ).catch(() => {});

      return;
    }

    // ABRIR FORMULÁRIO DE REPROVAÇÃO
    if (
      interaction.isButton() &&
      interaction.customId.startsWith('cadastro_reprovar:')
    ) {
      if (!isStaff(interaction.member)) {
        return interaction.reply({
          content: '⛔ Você não tem autorização para analisar cadastros.',
          ephemeral: true
        });
      }

      const [, userId, messageId] = interaction.customId.split(':');

      if (!userId || !messageId) {
        return interaction.reply({
          content: '❌ Identificação do cadastro inválida.',
          ephemeral: true
        });
      }

      const modal = new ModalBuilder()
        .setCustomId(`cadastro_justificativa:${userId}:${messageId}`)
        .setTitle('Reprovar cadastro');

      const motivo = new TextInputBuilder()
        .setCustomId('motivo')
        .setLabel('Justificativa da reprovação')
        .setStyle(TextInputStyle.Paragraph)
        .setMaxLength(500)
        .setRequired(true);

      modal.addComponents(
        new ActionRowBuilder().addComponents(motivo)
      );

      return interaction.showModal(modal);
    }

    // CONFIRMAR REPROVAÇÃO
    if (
      interaction.isModalSubmit() &&
      interaction.customId.startsWith('cadastro_justificativa:')
    ) {
      if (!isStaff(interaction.member)) {
        return interaction.reply({
          content: '⛔ Você não tem autorização para analisar cadastros.',
          ephemeral: true
        });
      }

      await interaction.deferReply({ ephemeral: true });

      const [, userId, messageId] = interaction.customId.split(':');
      const motivo = interaction.fields.getTextInputValue('motivo');

      if (!userId || !messageId) {
        return interaction.editReply(
          '❌ Identificação do cadastro inválida.'
        );
      }

      const queue = await findChannel(
        interaction.guild,
        '📥・fila-de-cadastros'
      );

      if (!queue || !queue.isTextBased() || !queue.messages) {
        return interaction.editReply(
          '❌ Fila de cadastros não encontrada.'
        );
      }

      const target = await queue.messages
        .fetch(messageId)
        .catch(() => null);

      if (!target || !target.embeds[0]) {
        return interaction.editReply(
          '❌ Não encontrei o cadastro original na fila.'
        );
      }

      const currentStatus = target.embeds[0].fields.find(
        field => field.name === '📌 Situação'
      );

      if (!currentStatus || currentStatus.value !== 'Aguardando análise') {
        return interaction.editReply(
          '⚠️ Este cadastro já foi analisado.'
        );
      }

      const member = await interaction.guild.members
        .fetch(userId)
        .catch(() => null);

      const embed = EmbedBuilder.from(target.embeds[0])
        .setColor(0xe74c3c)
        .spliceFields(5, 1, {
          name: '📌 Situação',
          value: `❌ Reprovado por ${interaction.user.tag}`
        })
        .addFields({
          name: '📝 Justificativa',
          value: motivo
        });

      await target.edit({
        embeds: [embed],
        components: []
      });

      if (member) {
        await member.send(
          `❌ Seu cadastro no **BH CITY** não foi aprovado.\n\n**Justificativa:** ${motivo}`
        ).catch(() => {});
      }

      return interaction.editReply(
        '✅ Reprovação registrada com sucesso.'
      );
    }

  } catch (error) {
    console.error('Erro na interação:', error);

    const message =
      '❌ Ocorreu um erro ao processar esta ação. Consulte os logs do bot.';

    if (interaction.deferred || interaction.replied) {
      await interaction.followUp({
        content: message,
        ephemeral: true
      }).catch(() => {});
    } else {
      await interaction.reply({
        content: message,
        ephemeral: true
      }).catch(() => {});
    }
  }
});

async function start() {
  const token = process.env.DISCORD_TOKEN;
  const clientId = process.env.CLIENT_ID;
  const guildId = process.env.GUILD_ID;

  if (!token || !clientId || !guildId) {
    throw new Error(
      'Variáveis do Discord não configuradas no Railway.'
    );
  }

  const rest = new REST({ version: '10' }).setToken(token);

  await rest.put(
    Routes.applicationGuildCommands(clientId, guildId),
    {
      body: commands.map(command => command.toJSON())
    }
  );

  console.log('✅ Comandos registrados.');

  await client.login(token);
}

start().catch(error => {
  console.error('Falha ao iniciar o BH CITY:', error);
  process.exit(1);
});
