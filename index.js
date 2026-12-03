

const {
  Client,
  GatewayIntentBits,
  PermissionFlagsBits,
  ChannelType,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  SlashCommandBuilder,
  REST,
  Routes
} = require("discord.js");

require("dotenv").config();

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const LOGO = "https://cdn.discordapp.com/attachments/1072710235023736913/1473375262199513250/alpha_roleplay.png.webp?ex=6b1253e4&is=6b110264&hm=5397cbb3a4bf50a4d2d5c92402bf21e433122a9eaf4294ac5bf95107e4c42b37&";

const BANNER = "https://cdn.discordapp.com/attachments/1221981689090412594/1578077994143064115/alpha-ticket-banner.png?ex=6b12e329&is=6b1191a9&hm=cfbd4ed8f266c7aece9d07b4d3f07167ca7131eceb5033253d44f961ca01cbca&";

const categories = {
  pub: {
    name: "Pub / Spam",
    emoji: "🚩",
    question: "Describe the spam or advertising."
  },
  bugs: {
    name: "Bugs",
    emoji: "🐛",
    question: "Describe the bug and where it happened."
  },
  abuse: {
    name: "Abuse",
    emoji: "⚠️",
    question: "Describe the incident."
  },
  support: {
    name: "Server Support",
    emoji: "🎮",
    question: "Explain what you need help with."
  },
  staff: {
    name: "Staff Report",
    emoji: "🛡️",
    question: "Describe the staff member's behavior."
  },
  donate: {
    name: "Donate",
    emoji: "💎",
    question: "Describe your donation request."
  }
};

function isStaff(member) {
  return member.permissions.has(
    PermissionFlagsBits.Administrator
  ) || (
    process.env.STAFF_ROLE_ID &&
    member.roles.cache.has(process.env.STAFF_ROLE_ID)
  );
}

const commands = [
  new SlashCommandBuilder()
    .setName("ticket-panel")
    .setDescription("Send the ticket panel"),

  new SlashCommandBuilder()
    .setName("embed-message")
    .setDescription("Send a custom embed")
    .addStringOption(o =>
      o.setName("title")
        .setDescription("Embed title")
        .setRequired(true))
    .addStringOption(o =>
      o.setName("description")
        .setDescription("Embed description")
        .setRequired(true))
    .addChannelOption(o =>
      o.setName("channel")
        .setDescription("Destination channel")
        .addChannelTypes(ChannelType.GuildText))
    .addStringOption(o =>
      o.setName("image")
        .setDescription("Image URL"))
].map(c => c.toJSON());

client.once("ready", async () => {
  console.log(`ALPHA SYSTEMS ONLINE: ${client.user.tag}`);

  try {
    const rest = new REST({ version: "10" })
      .setToken(process.env.TOKEN);

    await rest.put(
      Routes.applicationGuildCommands(
        client.user.id,
        process.env.GUILD_ID
      ),
      { body: commands }
    );

    console.log("Commands registered successfully!");
  } catch (error) {
    console.error("Registration error:", error);
  }
});

client.on("interactionCreate", async interaction => {
  try {

    // SLASH COMMANDS
    if (interaction.isChatInputCommand()) {

      if (!isStaff(interaction.member)) {
        return interaction.reply({
          content: "❌ You don't have permission.",
          ephemeral: true
        });
      }

      if (interaction.commandName === "ticket-panel") {

        const embed = new EmbedBuilder()
          .setColor("#1769FF")
          .setTitle("ALPHA ROLEPLAY")
          .setDescription(
            "◇ **PREMIUM SUPPORT CENTER** ◇\n\n" +
            "Welcome to Alpha Roleplay Support!\n" +
            "Our team is ready to assist you.\n\n" +
            "━━━━━━━━━━━━━━━━━━━━\n\n" +
            "🚩 **PUB / SPAM**\n" +
            "Report advertisements and spam.\n\n" +
            "🐛 **BUGS**\n" +
            "Report bugs and technical issues.\n\n" +
            "⚠️ **ABUSE**\n" +
            "Report violations and abuse.\n\n" +
            "🎮 **SERVER SUPPORT**\n" +
            "Get help with the server.\n\n" +
            "🛡️ **STAFF REPORT**\n" +
            "Report a staff member.\n\n" +
            "💎 **DONATE**\n" +
            "Support our community.\n\n" +
            "━━━━━━━━━━━━━━━━━━━━\n\n" +
            "Select a category below to create your ticket."
          )
          .setThumbnail(LOGO)
          .setImage(BANNER)
          .setFooter({
            text: "ALPHA SYSTEMS • Ticket Support"
          });

        const buttons = Object.entries(categories).map(
          ([id, data]) =>
            new ButtonBuilder()
              .setCustomId(`ticket:${id}`)
              .setLabel(data.name)
              .setEmoji(data.emoji)
              .setStyle(ButtonStyle.Secondary)
        );

        const row1 = new ActionRowBuilder()
          .addComponents(buttons.slice(0, 3));

        const row2 = new ActionRowBuilder()
          .addComponents(buttons.slice(3, 6));

        await interaction.channel.send({
          embeds: [embed],
          components: [row1, row2]
        });

        return interaction.reply({
          content: "✅ Ticket panel sent!",
          ephemeral: true
        });
      }

      if (interaction.commandName === "embed-message") {
        const title = interaction.options.getString("title");
        const description =
          interaction.options.getString("description");
        const image =
          interaction.options.getString("image");
        const channel =
          interaction.options.getChannel("channel") ||
          interaction.channel;

        const embed = new EmbedBuilder()
          .setColor("#1769FF")
          .setTitle(title)
          .setDescription(description)
          .setThumbnail(LOGO)
          .setFooter({ text: "ALPHA SYSTEMS" });

        if (image) embed.setImage(image);

        await channel.send({ embeds: [embed] });

        return interaction.reply({
          content: "✅ Embed sent successfully!",
          ephemeral: true
        });
      }
    }

    // OPEN TICKET FORM
    if (
      interaction.isButton() &&
      interaction.customId.startsWith("ticket:")
    ) {
      const id = interaction.customId.split(":")[1];
      const category = categories[id];

      if (!category) return;

      const modal = new ModalBuilder()
        .setCustomId(`form:${id}`)
        .setTitle(category.name);

      const question = new TextInputBuilder()
        .setCustomId("answer")
        .setLabel("Describe your request")
        .setPlaceholder(category.question)
        .setStyle(TextInputStyle.Paragraph)
        .setRequired(true)
        .setMaxLength(1000);

      const evidence = new TextInputBuilder()
        .setCustomId("evidence")
        .setLabel("Evidence / Screenshot link")
        .setPlaceholder("Optional")
        .setStyle(TextInputStyle.Short)
        .setRequired(false)
        .setMaxLength(300);

      modal.addComponents(
        new ActionRowBuilder().addComponents(question),
        new ActionRowBuilder().addComponents(evidence)
      );

      return interaction.showModal(modal);
    }

    // CREATE TICKET
    if (
      interaction.isModalSubmit() &&
      interaction.customId.startsWith("form:")
    ) {
      await interaction.deferReply({ ephemeral: true });

      const id = interaction.customId.split(":")[1];
      const category = categories[id];

      if (!category) {
        return interaction.editReply("Invalid category.");
      }

      const existing = interaction.guild.channels.cache.find(
        c => c.topic?.includes(
          `ticket-owner:${interaction.user.id}`
        )
      );

      if (existing) {
        return interaction.editReply(
          `❌ You already have a ticket: ${existing}`
        );
      }

      const answer =
        interaction.fields.getTextInputValue("answer");

      const evidence =
        interaction.fields.getTextInputValue("evidence") ||
        "No evidence provided";

      const overwrites = [
        {
          id: interaction.guild.id,
          deny: [PermissionFlagsBits.ViewChannel]
        },
        {
          id: interaction.user.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
            PermissionFlagsBits.AttachFiles
          ]
        }
      ];

      if (process.env.STAFF_ROLE_ID) {
        overwrites.push({
          id: process.env.STAFF_ROLE_ID,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
            PermissionFlagsBits.ManageMessages
          ]
        });
      }

      const options = {
        name: `${id}-${interaction.user.username}`
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, "-")
          .slice(0, 90),
        type: ChannelType.GuildText,
        topic: `ticket-owner:${interaction.user.id} | ${id}`,
        permissionOverwrites: overwrites
      };

      if (process.env.TICKET_CATEGORY_ID) {
        options.parent = process.env.TICKET_CATEGORY_ID;
      }

      const channel =
        await interaction.guild.channels.create(options);

      const embed = new EmbedBuilder()
        .setColor("#1769FF")
        .setTitle(`${category.emoji} ${category.name}`)
        .setThumbnail(LOGO)
        .setDescription(
          `Welcome ${interaction.user}!\n\n` +
          `**Category:** ${category.name}\n\n` +
          `**Request:**\n${answer}\n\n` +
          `**Evidence:**\n${evidence}\n\n` +
          "Our staff team will assist you shortly."
        )
        .setFooter({ text: "ALPHA SYSTEMS SUPPORT" })
        .setTimestamp();

      const buttons = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId("claim")
            .setLabel("Claim")
            .setEmoji("🙋")
            .setStyle(ButtonStyle.Primary),

          new ButtonBuilder()
            .setCustomId("close")
            .setLabel("Close")
            .setEmoji("🔒")
            .setStyle(ButtonStyle.Danger)
        );

      const staffMention = process.env.STAFF_ROLE_ID
        ? `<@&${process.env.STAFF_ROLE_ID}>`
        : "";

      await channel.send({
        content: `${interaction.user} ${staffMention}`,
        embeds: [embed],
        components: [buttons]
      });

      return interaction.editReply(
        `✅ Ticket created successfully: ${channel}`
      );
    }

    // CLAIM
    if (
      interaction.isButton() &&
      interaction.customId === "claim"
    ) {
      if (!isStaff(interaction.member)) {
        return interaction.reply({
          content: "❌ Staff only.",
          ephemeral: true
        });
      }

      const embed = EmbedBuilder
        .from(interaction.message.embeds[0])
        .addFields({
          name: "Claimed by",
          value: `${interaction.user}`
        });

      await interaction.message.edit({
        embeds: [embed]
      });

      return interaction.reply({
        content: `🙋 Claimed by ${interaction.user}`
      });
    }

    // CLOSE
    if (
      interaction.isButton() &&
      interaction.customId === "close"
    ) {
      const owner = interaction.channel.topic
        ?.match(/ticket-owner:(\d+)/)?.[1];

      if (
        interaction.user.id !== owner &&
        !isStaff(interaction.member)
      ) {
        return interaction.reply({
          content: "❌ You cannot close this ticket.",
          ephemeral: true
        });
      }

      await interaction.reply({
        content: "🔒 Ticket closing in 5 seconds..."
      });

      setTimeout(async () => {
        await interaction.channel.delete(
          "Ticket closed"
        ).catch(console.error);
      }, 5000);
    }

  } catch (error) {
    console.error(error);

    const message = {
      content: "❌ An error occurred. Check the bot console.",
      ephemeral: true
    };

    if (interaction.deferred || interaction.replied) {
      await interaction.followUp(message).catch(() => {});
    } else if (interaction.isRepliable()) {
      await interaction.reply(message).catch(() => {});
    }
  }
});

client.login(process.env.TOKEN);
