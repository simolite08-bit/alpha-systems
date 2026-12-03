






require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  PermissionFlagsBits,
  ChannelType,
  ActivityType,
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

const {
  joinVoiceChannel,
  entersState,
  VoiceConnectionStatus
} = require("@discordjs/voice");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// ORIGINAL IMAGES - DO NOT CHANGE
const LOGO = "https://cdn.discordapp.com/attachments/1072710235023736913/1473375262199513250/alpha_roleplay.png.webp?ex=6b1253e4&is=6b110264&hm=5397cbb3a4bf50a4d2d5c92402bf21e433122a9eaf4294ac5bf95107e4c42b37&";

const BANNER = "https://cdn.discordapp.com/attachments/1221981689090412594/1578077994143064115/alpha-ticket-banner.png?ex=6b12e329&is=6b1191a9&hm=cfbd4ed8f266c7aece9d07b4d3f07167ca7131eceb5033253d44f961ca01cbca&";

const PURPLE = "#9B59B6";

// SERVER IDS
const STAFF_ROLE_ID = "1572779885813043221";
const VOICE_CHANNEL_ID = "1572779988543996066";

// TICKET CATEGORIES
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

// ROLEPLAY RULES
const rules = [
  {
    name: "1. Roleplay (RP)",
    text: "هو أسلوب لعب يتقمص فيه اللاعب شخصية خيالية داخل المدينة. يجب أن تكون تصرفاتك منطقية وقريبة من الحياة الواقعية، كما يستحسن استخدام اسم واقعي لشخصيتك."
  },
  {
    name: "2. Power Gaming",
    text: "القيام بأفعال غير منطقية أو مستحيلة في الحياة الواقعية، مثل القفز من مكان مرتفع دون ضرر، أو التعرض لحادث والاستمرار دون ألم، أو الهروب من شخص يوجه سلاحاً نحوك."
  },
  {
    name: "3. Meta Gaming",
    text: "الحصول على معلومات خارج اللعبة (Discord أو البث المباشر...) واستعمالها داخل الرول بلاي. كما يمنع التعرف على شخص من صوته أو ملابسه دون أن يعرّف بنفسه."
  },
  {
    name: "4. Mass RP",
    text: "يجب أن تتصرف وكأن المدينة تحتوي على أكثر من مليوني ساكن، وينطبق ذلك على مراكز الشرطة والمستشفيات والشركات العامة والخاصة."
  },
  {
    name: "5. Mix RP",
    text: "عدم الخلط بين حياتك الحقيقية وحياة شخصيتك داخل اللعبة. كل شخصية لها حياة مستقلة داخل المدينة."
  },
  {
    name: "6. Troll",
    text: "استفزاز اللاعبين عمداً بهدف إزعاجهم أو افتعال المشاكل."
  },
  {
    name: "7. Force RP",
    text: "إجبار لاعب آخر على قبول سيناريو أو شروط دون إعطائه فرصة للرد أو التفاعل."
  },
  {
    name: "8. Car Kill (VDM)",
    text: "قتل اللاعبين باستخدام المركبة عمداً سواء كان بسبب أو بدون سبب."
  },
  {
    name: "9. Free Kill (RDM)",
    text: "قتل لاعب دون سبب منطقي أو دون سيناريو رول بلاي واضح."
  },
  {
    name: "10. Revenge Kill",
    text: "الانتقام من شخص قام بقتلك سابقاً بعد عودتك للحياة."
  },
  {
    name: "11. Fear RP",
    text: "يجب أن تخاف على حياة شخصيتك عندما تكون مهددة بسلاح أو في موقف خطر."
  },
  {
    name: "12. Win RP",
    text: "محاولة الفوز دائماً وعدم تقبل الخسارة أو استخدام طرق غير عادلة للفوز."
  },
  {
    name: "13. Fuir le RP (ALT-F4)",
    text: "الخروج من السيرفر عمداً للهروب من سيناريو جارٍ. في حالة الانقطاع يجب العودة فوراً لإكمال السيناريو."
  },
  {
    name: "14. Back To SafeZone",
    text: "الذهاب إلى منطقة آمنة للهروب من سيناريو جارٍ."
  },
  {
    name: "15. Back To RedZone",
    text: "الهروب إلى منطقة العصابات أثناء مطاردة الشرطة أو اللاعبين."
  },
  {
    name: "16. Bunny Jump",
    text: "القفز بشكل متكرر للتحرك بسرعة غير واقعية."
  },
  {
    name: "17. Chicken Run",
    text: "الركض بشكل عشوائي لتفادي إطلاق النار."
  },
  {
    name: "18. New Life Rule (NLR)",
    text: "عند دخولك في غيبوبة يجب نسيان الأحداث التي وقعت قبلها لمدة 10-15 دقيقة."
  },
  {
    name: "19. Raccourci RP",
    text: "اختصار السيناريو أو تخطي مراحل القصة بشكل غير منطقي."
  },
  {
    name: "20. Talk HRP",
    text: "التحدث خارج الرول بلاي أثناء السيناريو أو استعمال مصطلحات خارج RP."
  },
  {
    name: "21. Safe Zone",
    text: "يمنع القتل أو الاختطاف داخل المناطق الآمنة مثل المستشفى والوظائف القانونية والشركات."
  },
  {
    name: "22. Mort RP",
    text: "عند صدور Mort RP من الإدارة يتم حذف الشخصية بالكامل وحذف الممتلكات وإنشاء شخصية جديدة بذاكرة جديدة."
  },
  {
    name: "23. Discord During RP",
    text: "ممنوع التحدث في Discord أثناء لعب الرول بلاي."
  }
];

// CHECK SERVER OWNER OR TICKET TEAM
function isStaff(interaction) {
  if (!interaction.guild || !interaction.user) {
    return false;
  }

  if (interaction.user.id === interaction.guild.ownerId) {
    return true;
  }

  const member = interaction.member;

  if (member?.roles?.cache) {
    return member.roles.cache.has(STAFF_ROLE_ID);
  }

  if (Array.isArray(member?.roles)) {
    return member.roles.includes(STAFF_ROLE_ID);
  }

  return false;
}

// SLASH COMMANDS
const commands = [
  new SlashCommandBuilder()
    .setName("ticket-panel")
    .setDescription("Send the ticket panel"),

  new SlashCommandBuilder()
    .setName("rules-panel")
    .setDescription("Send the roleplay rules"),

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

// JOIN VOICE CHANNEL
async function connectToVoice() {
  try {
    const guild = await client.guilds.fetch(process.env.GUILD_ID);

    const channel = await guild.channels.fetch(VOICE_CHANNEL_ID);

    if (!channel) {
      console.error("Voice channel not found. Check VOICE_CHANNEL_ID.");
      return;
    }

    if (channel.type !== ChannelType.GuildVoice) {
      console.error("The configured channel is not a normal voice channel.");
      return;
    }

    const connection = joinVoiceChannel({
      channelId: channel.id,
      guildId: guild.id,
      adapterCreator: guild.voiceAdapterCreator,
      selfDeaf: true,
      selfMute: true
    });

    connection.on("error", error => {
      console.error("Voice connection error:", error);
    });

    await entersState(
      connection,
      VoiceConnectionStatus.Ready,
      30000
    );

    console.log("🌙 ALPHA SYSTEMS JOINED VOICE CHANNEL!");
  } catch (error) {
    console.error("Voice connection failed:", error);
  }
}

// BOT READY
client.once("ready", async () => {
  console.log(`ALPHA SYSTEMS ONLINE: ${client.user.tag}`);

  // BOT STATUS
  client.user.setPresence({
    activities: [
      {
        name: "🌙 ALPHA SYSTÈME BY LITE",
        type: ActivityType.Playing
      }
    ],
    status: "online"
  });

  // REGISTER SLASH COMMANDS
  try {
    if (!process.env.GUILD_ID) {
      throw new Error("GUILD_ID is missing from .env");
    }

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

  // CONNECT TO VOICE
  await connectToVoice();
});

// AUTOMATIC REPLIES - WHOLE SERVER
client.on("messageCreate", async message => {
  try {
    if (message.author.bot || !message.guild) return;

    const content = message.content.toLowerCase();

    const replies = [
      {
        keyword: "tchino",
        response: "jawn everyday"
      },
      {
        keyword: "lite",
        response: "KIT5ara ltichino ma ladimns"
      },
      {
        keyword: "konan",
        response: "ba9i mtl9o leh wify"
      },
      {
        keyword: "monsif",
        response: "5lato sahbto"
      }
    ];

    const match = replies.find(item => {
      const pattern = new RegExp(
        `(^|[^a-z0-9])${item.keyword}([^a-z0-9]|$)`,
        "i"
      );

      return pattern.test(content);
    });

    if (match) {
      await message.reply({
        content: match.response,
        allowedMentions: {
          repliedUser: false
        }
      });
    }
  } catch (error) {
    console.error("AUTO REPLY ERROR:", error);
  }
});

// INTERACTIONS
client.on("interactionCreate", async interaction => {
  try {

    // SLASH COMMANDS
    if (interaction.isChatInputCommand()) {

      if (!isStaff(interaction)) {
        return interaction.reply({
          content: "❌ Only Ticket Team can use this command.",
          ephemeral: true
        });
      }

      // TICKET PANEL
      if (interaction.commandName === "ticket-panel") {
        const embed = new EmbedBuilder()
          .setColor(PURPLE)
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

      // ROLEPLAY RULES PANEL
      if (interaction.commandName === "rules-panel") {
        await interaction.deferReply({ ephemeral: true });

        const chunks = [
          rules.slice(0, 8),
          rules.slice(8, 16),
          rules.slice(16, 23)
        ];

        for (let i = 0; i < chunks.length; i++) {
          const description = chunks[i]
            .map(rule => `**${rule.name}**\n${rule.text}`)
            .join("\n\n━━━━━━━━━━━━━━━━━━━━\n\n");

          const embed = new EmbedBuilder()
            .setColor(PURPLE)
            .setTitle(
              `📖 ALPHA ROLEPLAY | ROLEPLAY RULES ${i + 1}/3`
            )
            .setDescription(description)
            .setThumbnail(LOGO)
            .setFooter({
              text: `ALPHA SYSTEMS • Rules • Page ${i + 1}/3`
            })
            .setTimestamp();

          await interaction.channel.send({
            embeds: [embed]
          });
        }

        return interaction.editReply(
          "✅ All 23 Roleplay Rules have been sent!"
        );
      }

      // CUSTOM EMBED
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
          .setColor(PURPLE)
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

      const ticketMember = await interaction.guild.members
        .fetch(interaction.user.id)
        .catch(() => null);

      if (!ticketMember) {
        return interaction.editReply(
          "❌ Could not find your server member profile."
        );
      }

      // CHECK EXISTING TICKET
      const existing = interaction.guild.channels.cache.find(
        c =>
          c.type === ChannelType.GuildText &&
          c.topic?.includes(`ticket-owner:${interaction.user.id}`)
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

      // FETCH TICKET TEAM ROLE
      const staffRole = await interaction.guild.roles
        .fetch(STAFF_ROLE_ID)
        .catch(() => null);

      if (!staffRole) {
        console.error(
          "Ticket Team role not found:",
          STAFF_ROLE_ID
        );

        return interaction.editReply(
          "❌ Ticket Team role was not found in this server. Check the Role ID."
        );
      }

      // PRIVATE TICKET PERMISSIONS
      const overwrites = [
        {
          id: interaction.guild.roles.everyone,
          deny: [PermissionFlagsBits.ViewChannel]
        },
        {
          id: ticketMember,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
            PermissionFlagsBits.AttachFiles
          ]
        },
        {
          id: staffRole,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
            PermissionFlagsBits.AttachFiles,
            PermissionFlagsBits.ManageMessages
          ]
        }
      ];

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

      const channel = await interaction.guild.channels.create(options);

      const embed = new EmbedBuilder()
        .setColor(PURPLE)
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

      await channel.send({
        content: `${interaction.user} <@&${staffRole.id}>`,
        embeds: [embed],
        components: [buttons]
      });

      return interaction.editReply(
        `✅ Ticket created successfully: ${channel}`
      );
    }

    // CLAIM TICKET - TICKET TEAM ONLY
    if (
      interaction.isButton() &&
      interaction.customId === "claim"
    ) {
      if (!isStaff(interaction)) {
        return interaction.reply({
          content: "❌ Ticket Team only.",
          ephemeral: true
        });
      }

      const originalEmbed = interaction.message.embeds[0];

      if (!originalEmbed) {
        return interaction.reply({
          content: "❌ Ticket embed not found.",
          ephemeral: true
        });
      }

      if (
        originalEmbed.fields?.some(
          field => field.name === "Claimed by"
        )
      ) {
        return interaction.reply({
          content: "❌ This ticket has already been claimed.",
          ephemeral: true
        });
      }

      const embed = EmbedBuilder
        .from(originalEmbed)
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

    // CLOSE TICKET
    if (
      interaction.isButton() &&
      interaction.customId === "close"
    ) {
      const owner = interaction.channel.topic
        ?.match(/ticket-owner:(\d+)/)?.[1];

      if (
        interaction.user.id !== owner &&
        !isStaff(interaction)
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
    console.error("TICKET / INTERACTION ERROR:", error);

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






