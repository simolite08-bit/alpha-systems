


require("dotenv").config();

const fs = require("fs");
const path = require("path");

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
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildPresences
  ]
});

// IMAGES
const LOGO = "https://cdn.discordapp.com/attachments/1072710235023736913/1473375262199513250/alpha_roleplay.png.webp?ex=6b1253e4&is=6b110264&hm=5397cbb3a4bf50a4d2d5c92402bf21e433122a9eaf4294ac5bf95107e4c42b37&";

const BANNER = "https://cdn.discordapp.com/attachments/1221981689090412594/1578077994143064115/alpha-ticket-banner.png?ex=6b12e329&is=6b1191a9&hm=cfbd4ed8f266c7aece9d07b4d3f07167ca7131eceb5033253d44f961ca01cbca&";

const ALPHA_IMAGE = "https://cdn.discordapp.com/attachments/1578176513080299743/1578198975981555722/IMG_2352.png?ex=6b1353d5&is=6b120255&hm=a350a5c1742dbee2cdd6e5ddc26386036623879ca2ca2a2012fbeb662edefc90&";

const PLATFORM_IMAGE = "https://cdn.discordapp.com/attachments/1578176513080299743/1578224468826792076/43F3FC8E-04A2-4DB5-A2B9-2790E2ABB63E.png?ex=6b136b93&is=6b121a13&hm=388535ab0e6198c1c0f24a9d2c9626668ba9759c7e4568b169fa7ba6791e9777&";

const STATUS_IMAGE = "https://cdn.discordapp.com/attachments/1578176513080299743/1578410775297532005/E5194C64-E3E9-41F3-BABF-33A0B9F6C2AD.png?ex=6b141916&is=6b12c796&hm=607905b232f382866a2844a50fead8582f533c55d53018e2847daef46b6b7fcb&";

const PURPLE = "#9B59B6";

// SOUFYAN IMAGE
const SOUFYAN_IMAGE = "https://cdn.discordapp.com/attachments/1578176513080299743/1578476083391758346/IMG_0005.jpg?ex=6b1455e8&is=6b130468&hm=d58749bd40295de222fb402783db658b142cc8a252f7581c5bbe13811dc9361b&";

// ROLE IDS
const STAFF_ROLE_ID = "1572779885813043221";
const GANG_ROLE_ID = "1574146390223757542";
const FACTION_ROLE_ID = "1574146125500387409";

// PLATFORM ROLES
const PC_ROLE_ID = "1578223233067389029";
const PHONE_ROLE_ID = "1578223283193516032";

const VOICE_CHANNEL_ID = "1572779988543996066";

// SERVER STATS
const STATS_CHANNEL_NAME = "📊・server-stats";
const STATS_UPDATE_INTERVAL = 60 * 1000;
const STATS_FILE = path.join(__dirname, "server-stats.json");

// LOAD SAVED STATISTICS
function loadStats() {
  try {
    if (!fs.existsSync(STATS_FILE)) {
      return {};
    }

    return JSON.parse(fs.readFileSync(STATS_FILE, "utf8"));
  } catch (error) {
    console.error("STATS FILE ERROR:", error);
    return {};
  }
}

const savedStats = loadStats();

function saveStats() {
  try {
    fs.writeFileSync(
      STATS_FILE,
      JSON.stringify(savedStats, null, 2),
      "utf8"
    );
  } catch (error) {
    console.error("STATS SAVE ERROR:", error);
  }
}

function getGuildStats(guildId) {
  if (!savedStats[guildId]) {
    savedStats[guildId] = {
      joined: 0,
      left: 0,
      channelId: null,
      messageId: null
    };

    saveStats();
  }

  return savedStats[guildId];
}

// NORMAL TICKET CATEGORIES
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

// GANG QUESTIONS
const gangQuestions = [
  {
    name: "Name RP",
    question: "شنو هو الاسم ديال الشخصية ديالك فـ RP؟"
  },
  {
    name: "Age IRL",
    question: "شحال فعمرك فالحياة الواقعية؟"
  },
  {
    name: "Name Gang",
    question: "شنو هو الاسم اللي بغيتي تعطي للعصابة ديالك؟"
  },
  {
    name: "Members +4",
    question: "شحال من واحد غادي يكون معاك فالعصابة؟ (خاص على الأقل 4 أعضاء)"
  },
  {
    name: "Color Bandana",
    question: "شنو هو اللون اللي بغيتي يكون خاص بالعصابة ديالك؟"
  },
  {
    name: "Story Gang",
    question: "عطينا القصة ديال العصابة ديالك، كيفاش تأسسات وشنو الهدف ديالها؟"
  }
];

// FACTION QUESTIONS
const factionQuestions = [
  {
    name: "Name RP",
    question: "شنو هو الاسم ديال الشخصية ديالك فـ RP؟"
  },
  {
    name: "Age IRL",
    question: "شحال فعمرك فالحياة الواقعية؟"
  },
  {
    name: "Faction Name",
    question: "شنو هو الاسم اللي بغيتي تعطي للفاكسيون ديالك؟"
  }
];

// ACTIVE APPLICATIONS
const applicationSessions = new Map();

// ROLEPLAY RULES
const rules = [
  {
    name: "1. Roleplay (RP)",
    text: "هو أسلوب لعب يتقمص فيه اللاعب شخصية خيالية داخل المدينة. يجب أن تكون تصرفاتك منطقية وقريبة من الحياة الواقعية، كما يستحسن استخدام اسم واقعي لشخصيتك."
  },
  {
    name: "2. Power Gaming",
    text: "القيام بأفعال غير منطقية أو مستحيلة في الحياة الواقعية."
  },
  {
    name: "3. Meta Gaming",
    text: "الحصول على معلومات خارج اللعبة واستعمالها داخل الرول بلاي."
  },
  {
    name: "4. Mass RP",
    text: "يجب أن تتصرف وكأن المدينة تحتوي على أكثر من مليوني ساكن."
  },
  {
    name: "5. Mix RP",
    text: "عدم الخلط بين حياتك الحقيقية وحياة شخصيتك داخل اللعبة."
  },
  {
    name: "6. Troll",
    text: "استفزاز اللاعبين عمداً بهدف إزعاجهم."
  },
  {
    name: "7. Force RP",
    text: "إجبار لاعب آخر على قبول سيناريو أو شروط دون إعطائه فرصة للرد."
  },
  {
    name: "8. Car Kill (VDM)",
    text: "قتل اللاعبين باستخدام المركبة عمداً."
  },
  {
    name: "9. Free Kill (RDM)",
    text: "قتل لاعب دون سبب منطقي."
  },
  {
    name: "10. Revenge Kill",
    text: "الانتقام من شخص قام بقتلك سابقاً."
  },
  {
    name: "11. Fear RP",
    text: "يجب أن تخاف على حياة شخصيتك عندما تكون مهددة."
  },
  {
    name: "12. Win RP",
    text: "محاولة الفوز دائماً وعدم تقبل الخسارة."
  },
  {
    name: "13. Fuir le RP (ALT-F4)",
    text: "الخروج من السيرفر عمداً للهروب من سيناريو."
  },
  {
    name: "14. Back To SafeZone",
    text: "الذهاب إلى منطقة آمنة للهروب من سيناريو."
  },
  {
    name: "15. Back To RedZone",
    text: "الهروب إلى منطقة العصابات أثناء المطاردة."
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
    text: "عند دخولك في غيبوبة يجب نسيان الأحداث السابقة لمدة 10-15 دقيقة."
  },
  {
    name: "19. Raccourci RP",
    text: "اختصار السيناريو أو تخطي مراحل القصة."
  },
  {
    name: "20. Talk HRP",
    text: "التحدث خارج الرول بلاي أثناء السيناريو."
  },
  {
    name: "21. Safe Zone",
    text: "يمنع القتل أو الاختطاف داخل المناطق الآمنة."
  },
  {
    name: "22. Mort RP",
    text: "عند صدور Mort RP من الإدارة يتم حذف الشخصية بالكامل."
  },
  {
    name: "23. Discord During RP",
    text: "ممنوع التحدث في Discord أثناء لعب الرول بلاي."
  }
];

// CHECK TICKET TEAM
function isStaff(interaction) {
  if (!interaction.guild || !interaction.user) return false;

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

// CHECK WHO CAN MANAGE A TICKET
function canManageTicket(interaction) {
  if (isStaff(interaction)) return true;

  const topic = interaction.channel?.topic || "";
  const member = interaction.member;

  if (!member?.roles?.cache) return false;

  if (topic.includes("| gang")) {
    return member.roles.cache.has(GANG_ROLE_ID);
  }

  if (topic.includes("| faction")) {
    return member.roles.cache.has(FACTION_ROLE_ID);
  }

  return false;
}

// TICKET BUTTONS
function ticketButtons() {
  return new ActionRowBuilder().addComponents(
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
}

// CHECK IF USER ALREADY HAS A TICKET
function findUserTicket(guild, userId) {
  return guild.channels.cache.find(
    channel =>
      channel.type === ChannelType.GuildText &&
      channel.topic?.includes(`ticket-owner:${userId}`)
  );
}

// SERVER STATS EMBED
function createStatsEmbed(guild, stats, online, idle) {
  return new EmbedBuilder()
    .setColor(PURPLE)
    .setTitle("📊 ALPHA ROLEPLAY | SERVER STATISTICS")
    .setDescription(
      "Live community statistics\n" +
      "━━━━━━━━━━━━━━━━━━━━"
    )
    .addFields(
      {
        name: "👥 Total Members",
        value: `**${guild.memberCount.toLocaleString("en-US")}**`,
        inline: true
      },
      {
        name: "🟢 Online",
        value: `**${online.toLocaleString("en-US")}**`,
        inline: true
      },
      {
        name: "🌙 Idle",
        value: `**${idle.toLocaleString("en-US")}**`,
        inline: true
      },
      {
        name: "📥 Total Joined",
        value: `**${stats.joined.toLocaleString("en-US")}**`,
        inline: true
      },
      {
        name: "📤 Total Left",
        value: `**${stats.left.toLocaleString("en-US")}**`,
        inline: true
      },
      {
        name: "📡 Status",
        value: "🟢 Statistics updating automatically",
        inline: false
      }
    )
    .setImage(STATUS_IMAGE)
    .setThumbnail(LOGO)
    .setFooter({
      text: "ALPHA SYSTEMS • SERVER LIVE STATISTICS"
    })
    .setTimestamp();
}

// UPDATE SERVER STATS PANEL
async function updateServerStats(guild) {
  try {
    const stats = getGuildStats(guild.id);

    await guild.members.fetch();

    const members = guild.members.cache;

    const online = members.filter(
      member => member.presence?.status === "online"
    ).size;

    const idle = members.filter(
      member => member.presence?.status === "idle"
    ).size;

    let channel = null;

    if (stats.channelId) {
      channel = await guild.channels
        .fetch(stats.channelId)
        .catch(() => null);
    }

    if (!channel) {
      channel = guild.channels.cache.find(
        item =>
          item.type === ChannelType.GuildText &&
          item.name === STATS_CHANNEL_NAME
      );
    }

    if (!channel) {
      channel = await guild.channels.create({
        name: STATS_CHANNEL_NAME,
        type: ChannelType.GuildText,
        topic: "ALPHA ROLEPLAY live server statistics"
      });
    }

    stats.channelId = channel.id;
    saveStats();

    const embed = createStatsEmbed(
      guild,
      stats,
      online,
      idle
    );

    let statsMessage = null;

    if (stats.messageId) {
      statsMessage = await channel.messages
        .fetch(stats.messageId)
        .catch(() => null);
    }

    if (!statsMessage) {
      statsMessage = await channel.send({
        embeds: [embed]
      });

      stats.messageId = statsMessage.id;
      saveStats();
    } else {
      await statsMessage.edit({
        embeds: [embed]
      });
    }

    console.log("📊 SERVER STATISTICS UPDATED!");
  } catch (error) {
    console.error("SERVER STATS ERROR:", error);
  }
}

// CREATE GANG OR FACTION TICKET
async function createApplicationTicket(interaction, type) {
  const isGang = type === "gang";

  const questions = isGang ? gangQuestions : factionQuestions;
  const roleId = isGang ? GANG_ROLE_ID : FACTION_ROLE_ID;
  const title = isGang ? "💀 GANG CREATION" : "⚔️ FACTION CREATION";
  const roleName = isGang ? "Gang Management" : "Faction Management";

  const existing = findUserTicket(
    interaction.guild,
    interaction.user.id
  );

  if (existing) {
    return interaction.editReply(
      `❌ عندك تيكيت مفتوح من قبل: ${existing}`
    );
  }

  const ticketMember = await interaction.guild.members
    .fetch(interaction.user.id)
    .catch(() => null);

  if (!ticketMember) {
    return interaction.editReply("❌ ما قدرناش نلقاو الحساب ديالك.");
  }

  const staffRole = await interaction.guild.roles
    .fetch(STAFF_ROLE_ID)
    .catch(() => null);

  const managementRole = await interaction.guild.roles
    .fetch(roleId)
    .catch(() => null);

  if (!staffRole) {
    return interaction.editReply(
      "❌ Ticket Team role not found. Check the Role ID."
    );
  }

  if (!managementRole) {
    return interaction.editReply(
      `❌ ${roleName} role not found. Check the Role ID.`
    );
  }

  const options = {
    name: `${type}-${interaction.user.username}`
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .slice(0, 90),

    type: ChannelType.GuildText,

    topic: `ticket-owner:${interaction.user.id} | ${type}`,

    permissionOverwrites: [
      {
        id: interaction.guild.roles.everyone,
        deny: [PermissionFlagsBits.ViewChannel]
      },
      {
        id: ticketMember.id,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory,
          PermissionFlagsBits.AttachFiles
        ]
      },
      {
        id: staffRole.id,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory,
          PermissionFlagsBits.AttachFiles,
          PermissionFlagsBits.ManageMessages
        ]
      },
      {
        id: managementRole.id,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory,
          PermissionFlagsBits.AttachFiles,
          PermissionFlagsBits.ManageMessages
        ]
      }
    ]
  };

  if (process.env.TICKET_CATEGORY_ID) {
    options.parent = process.env.TICKET_CATEGORY_ID;
  }

  const channel = await interaction.guild.channels.create(options);

  applicationSessions.set(channel.id, {
    userId: interaction.user.id,
    type,
    questions,
    answers: [],
    step: 0
  });

  const welcome = new EmbedBuilder()
    .setColor(PURPLE)
    .setTitle(title)
    .setThumbnail(LOGO)
    .setDescription(
      `مرحبا ${interaction.user}!\n\n` +
      "باش تقدم الطلب ديالك، جاوب على الأسئلة واحد بواحد.\n\n" +
      "⚠️ جاوب على كل سؤال باش ندوزو للسؤال الموالي."
    )
    .setFooter({
      text: `ALPHA SYSTEMS • ${roleName.toUpperCase()}`
    })
    .setTimestamp();

  await channel.send({
    content: `${interaction.user}`,
    embeds: [welcome]
  });

  const firstQuestion = questions[0];

  await channel.send({
    embeds: [
      new EmbedBuilder()
        .setColor(PURPLE)
        .setTitle(`1/${questions.length} • ${firstQuestion.name}`)
        .setDescription(firstQuestion.question)
        .setFooter({ text: "ALPHA SYSTEMS" })
    ]
  });

  return interaction.editReply(
    `✅ تيكت ${isGang ? "Gang" : "Faction"} Creation ديالك تصايب: ${channel}`
  );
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
    .setName("platform-panel")
    .setDescription("Send PC / Phone player role panel"),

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

// VOICE CONNECTION
async function connectToVoice() {
  try {
    const guild = await client.guilds.fetch(process.env.GUILD_ID);
    const channel = await guild.channels.fetch(VOICE_CHANNEL_ID);

    if (!channel || channel.type !== ChannelType.GuildVoice) {
      console.error("Voice channel not found or invalid.");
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

  client.user.setPresence({
    activities: [
      {
        name: "🌙 ALPHA SYSTÈME BY LITE",
        type: ActivityType.Playing
      }
    ],
    status: "idle"
  });

  try {
    if (!process.env.GUILD_ID) {
      throw new Error("GUILD_ID is missing from .env");
    }

    const rest = new REST({ version: "10" }).setToken(
      process.env.TOKEN
    );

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

  await connectToVoice();

  const statsGuild = await client.guilds
    .fetch(process.env.GUILD_ID)
    .catch(() => null);

  if (statsGuild) {
    await updateServerStats(statsGuild);

    setInterval(() => {
      updateServerStats(statsGuild);
    }, STATS_UPDATE_INTERVAL);
  }
});

// COUNT NEW MEMBERS
client.on("guildMemberAdd", async member => {
  try {
    const stats = getGuildStats(member.guild.id);

    stats.joined++;
    saveStats();

    await updateServerStats(member.guild);
  } catch (error) {
    console.error("MEMBER JOIN STATS ERROR:", error);
  }
});

// COUNT MEMBERS WHO LEFT
client.on("guildMemberRemove", async member => {
  try {
    const stats = getGuildStats(member.guild.id);

    stats.left++;
    saveStats();

    await updateServerStats(member.guild);
  } catch (error) {
    console.error("MEMBER LEAVE STATS ERROR:", error);
  }
});

// MESSAGE CREATE
client.on("messageCreate", async message => {
  try {
    if (message.author.bot || !message.guild) return;

    // GANG AND FACTION APPLICATION ANSWERS
    const session = applicationSessions.get(message.channel.id);

    if (session) {
      if (message.author.id !== session.userId) return;

      const answer = message.content.trim();

      if (!answer) return;

      if (answer.length > 1000) {
        return message.reply(
          "❌ الجواب طويل بزاف، حاول تختصره."
        );
      }

      if (session.type === "gang" && session.step === 3) {
        const memberCount = answer.match(/\d+/);

        if (!memberCount || Number(memberCount[0]) < 4) {
          return message.reply(
            "❌ خاص العصابة يكون فيها على الأقل 4 أعضاء. عاود جاوب."
          );
        }
      }

      session.answers.push(answer);
      session.step++;

      if (session.step < session.questions.length) {
        const question = session.questions[session.step];

        const embed = new EmbedBuilder()
          .setColor(PURPLE)
          .setTitle(
            `${session.step + 1}/${session.questions.length} • ${question.name}`
          )
          .setDescription(question.question)
          .setFooter({
            text: `ALPHA SYSTEMS • ${session.type.toUpperCase()} CREATION`
          });

        return message.channel.send({ embeds: [embed] });
      }

      // APPLICATION COMPLETED
      const isGang = session.type === "gang";
      const roleId = isGang ? GANG_ROLE_ID : FACTION_ROLE_ID;
      const roleName = isGang ? "GANG MANAGEMENT" : "FACTION MANAGEMENT";
      const applicationTitle = isGang
        ? "💀 GANG CREATION APPLICATION"
        : "⚔️ FACTION CREATION APPLICATION";

      const summary = new EmbedBuilder()
        .setColor(PURPLE)
        .setTitle(applicationTitle)
        .setDescription("تم تسجيل طلبك بنجاح!")
        .setThumbnail(LOGO)
        .addFields(
          ...session.questions.map((question, index) => ({
            name: question.name,
            value: session.answers[index] || "Not provided",
            inline: false
          })),
          {
            name: "Application Status",
            value: "🟡 Pending Review",
            inline: false
          },
          {
            name: "Applicant",
            value: `<@${session.userId}>`,
            inline: false
          }
        )
        .setFooter({
          text: `ALPHA SYSTEMS • ${roleName}`
        })
        .setTimestamp();

      const staffRole = await message.guild.roles
        .fetch(STAFF_ROLE_ID)
        .catch(() => null);

      const managementRole = await message.guild.roles
        .fetch(roleId)
        .catch(() => null);

      const mentions = [];

      if (staffRole) mentions.push(`<@&${staffRole.id}>`);
      if (managementRole) mentions.push(`<@&${managementRole.id}>`);

      await message.channel.send({
        content: mentions.join(" "),
        embeds: [summary],
        components: [ticketButtons()],
        allowedMentions: {
          roles: [STAFF_ROLE_ID, roleId]
        }
      });

      await message.channel.send(
        `✅ شكراً ليك! تسجلات جميع المعلومات ديالك. تسنى حتى يراجع ${roleName}.`
      );

      applicationSessions.delete(message.channel.id);
      return;
    }

    // AUTOMATIC REPLIES
    const content = message.content.toLowerCase();

    // SOUFYAN AUTO REPLY WITH IMAGE
    const soufyanPattern = /(^|[^a-z0-9])soufyan([^a-z0-9]|$)/i;

    if (soufyanPattern.test(content)) {
      const soufyanEmbed = new EmbedBuilder()
        .setColor(PURPLE)
        .setDescription("**hanaa active ma server**")
        .setImage(SOUFYAN_IMAGE);

      await message.reply({
        embeds: [soufyanEmbed],
        allowedMentions: { repliedUser: false }
      });

      return;
    }

    // ALPHA AUTO REPLY WITH IMAGE
    const alphaPattern = /(^|[^a-z0-9])alpha([^a-z0-9]|$)/i;

    if (alphaPattern.test(content)) {
      const alphaEmbed = new EmbedBuilder()
        .setColor(PURPLE)
        .setDescription("🏆 **ALPHA is the best server**")
        .setImage(ALPHA_IMAGE);

      await message.reply({
        embeds: [alphaEmbed],
        allowedMentions: { repliedUser: false }
      });

      return;
    }

    // OLD AUTOMATIC REPLIES
    const replies = [
      { keyword: "tchino", response: "jawn everyday" },
      { keyword: "lite", response: "KIT5ara ltichino ma ladimns" },
      { keyword: "konan", response: "ba9i mtl9o leh wify" },
      { keyword: "monsif", response: "5lato sahbto" }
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
        allowedMentions: { repliedUser: false }
      });
    }
  } catch (error) {
    console.error("MESSAGE ERROR:", error);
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
            "💀 **GANG CREATION**\n" +
            "طلب إنشاء عصابة جديدة.\n\n" +
            "⚔️ **FACTION CREATION**\n" +
            "طلب إنشاء فاكسيون جديد.\n\n" +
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

        const row1 = new ActionRowBuilder().addComponents(
          buttons.slice(0, 3)
        );

        const row2 = new ActionRowBuilder().addComponents(
          buttons.slice(3, 6)
        );

        const row3 = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId("gang:create")
            .setLabel("GANG CREATION")
            .setEmoji("💀")
            .setStyle(ButtonStyle.Danger),

          new ButtonBuilder()
            .setCustomId("faction:create")
            .setLabel("FACTION CREATION")
            .setEmoji("⚔️")
            .setStyle(ButtonStyle.Primary)
        );

        await interaction.channel.send({
          embeds: [embed],
          components: [row1, row2, row3]
        });

        return interaction.reply({
          content: "✅ Ticket panel sent!",
          ephemeral: true
        });
      }

      // RULES PANEL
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

          await interaction.channel.send({ embeds: [embed] });
        }

        return interaction.editReply(
          "✅ All 23 Roleplay Rules have been sent!"
        );
      }

      // PLATFORM PANEL
      if (interaction.commandName === "platform-panel") {
        const embed = new EmbedBuilder()
          .setColor(PURPLE)
          .setTitle("🎮 ALPHA ROLEPLAY | CHOOSE YOUR PLATFORM")
          .setDescription(
            "**Welcome to ALPHA ROLEPLAY!**\n\n" +
            "Choose your gaming platform below to receive your role.\n\n" +
            "🖥️ **PC PLAYER**\n" +
            "For players using a computer.\n\n" +
            "📱 **PHONE PLAYER**\n" +
            "For players using a mobile device.\n\n" +
            "━━━━━━━━━━━━━━━━━━━━\n" +
            "Select your platform below."
          )
          .setImage(PLATFORM_IMAGE)
          .setFooter({
            text: "ALPHA SYSTEMS • PLATFORM SELECTION"
          })
          .setTimestamp();

        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId("platform:pc")
            .setLabel("PC PLAYER")
            .setEmoji("🖥️")
            .setStyle(ButtonStyle.Primary),

          new ButtonBuilder()
            .setCustomId("platform:phone")
            .setLabel("PHONE PLAYER")
            .setEmoji("📱")
            .setStyle(ButtonStyle.Success)
        );

        await interaction.channel.send({
          embeds: [embed],
          components: [row]
        });

        return interaction.reply({
          content: "✅ Platform panel sent successfully!",
          ephemeral: true
        });
      }

      // CUSTOM EMBED
      if (interaction.commandName === "embed-message") {
        const title = interaction.options.getString("title");
        const description = interaction.options.getString("description");
        const image = interaction.options.getString("image");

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

    // PLATFORM ROLE SELECTION
    if (
      interaction.isButton() &&
      interaction.customId.startsWith("platform:")
    ) {
      await interaction.deferReply({ ephemeral: true });

      const member = await interaction.guild.members
        .fetch(interaction.user.id)
        .catch(() => null);

      if (!member) {
        return interaction.editReply("❌ Member not found.");
      }

      const isPC = interaction.customId === "platform:pc";

      const selectedRoleId = isPC ? PC_ROLE_ID : PHONE_ROLE_ID;
      const oppositeRoleId = isPC ? PHONE_ROLE_ID : PC_ROLE_ID;

      const selectedRole = await interaction.guild.roles
        .fetch(selectedRoleId)
        .catch(() => null);

      const oppositeRole = await interaction.guild.roles
        .fetch(oppositeRoleId)
        .catch(() => null);

      if (!selectedRole || !oppositeRole) {
        return interaction.editReply(
          "❌ Platform role not found. Check the Role IDs."
        );
      }

      const botMember = interaction.guild.members.me;

      if (
        !botMember ||
        !botMember.permissions.has(PermissionFlagsBits.ManageRoles)
      ) {
        return interaction.editReply(
          "❌ Bot needs Manage Roles permission."
        );
      }

      if (
        selectedRole.position >= botMember.roles.highest.position ||
        oppositeRole.position >= botMember.roles.highest.position
      ) {
        return interaction.editReply(
          "❌ Move the bot role above both platform roles."
        );
      }

      if (member.roles.cache.has(selectedRoleId)) {
        return interaction.editReply(
          `✅ You already have the ${isPC ? "PC PLAYER" : "PHONE PLAYER"} role!`
        );
      }

      try {
        if (member.roles.cache.has(oppositeRoleId)) {
          await member.roles.remove(oppositeRoleId);
        }

        await member.roles.add(selectedRoleId);

        return interaction.editReply(
          `✅ Platform updated successfully!\n\n` +
          `${isPC ? "🖥️ PC PLAYER" : "📱 PHONE PLAYER"} role added.`
        );
      } catch (error) {
        console.error("PLATFORM ROLE ERROR:", error);

        return interaction.editReply(
          "❌ Could not update your platform role."
        );
      }
    }

    // GANG CREATION BUTTON
    if (
      interaction.isButton() &&
      interaction.customId === "gang:create"
    ) {
      await interaction.deferReply({ ephemeral: true });

      return createApplicationTicket(interaction, "gang");
    }

    // FACTION CREATION BUTTON
    if (
      interaction.isButton() &&
      interaction.customId === "faction:create"
    ) {
      await interaction.deferReply({ ephemeral: true });

      return createApplicationTicket(interaction, "faction");
    }

    // OPEN NORMAL TICKET FORM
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

    // CREATE NORMAL TICKET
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

      const existing = findUserTicket(
        interaction.guild,
        interaction.user.id
      );

      if (existing) {
        return interaction.editReply(
          `❌ You already have a ticket: ${existing}`
        );
      }

      const answer = interaction.fields.getTextInputValue("answer");

      const evidence =
        interaction.fields.getTextInputValue("evidence") ||
        "No evidence provided";

      const staffRole = await interaction.guild.roles
        .fetch(STAFF_ROLE_ID)
        .catch(() => null);

      if (!staffRole) {
        return interaction.editReply(
          "❌ Ticket Team role not found."
        );
      }

      const options = {
        name: `${id}-${interaction.user.username}`
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, "-")
          .slice(0, 90),

        type: ChannelType.GuildText,

        topic: `ticket-owner:${interaction.user.id} | ${id}`,

        permissionOverwrites: [
          {
            id: interaction.guild.roles.everyone,
            deny: [PermissionFlagsBits.ViewChannel]
          },
          {
            id: ticketMember.id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages,
              PermissionFlagsBits.ReadMessageHistory,
              PermissionFlagsBits.AttachFiles
            ]
          },
          {
            id: staffRole.id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages,
              PermissionFlagsBits.ReadMessageHistory,
              PermissionFlagsBits.AttachFiles,
              PermissionFlagsBits.ManageMessages
            ]
          }
        ]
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

      await channel.send({
        content: `${interaction.user} <@&${staffRole.id}>`,
        embeds: [embed],
        components: [ticketButtons()]
      });

      return interaction.editReply(
        `✅ Ticket created successfully: ${channel}`
      );
    }

    // CLAIM TICKET
    if (
      interaction.isButton() &&
      interaction.customId === "claim"
    ) {
      if (!canManageTicket(interaction)) {
        return interaction.reply({
          content: "❌ ما عندكش الصلاحية باش تدير Claim لهاد التيكيت.",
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
        !canManageTicket(interaction)
      ) {
        return interaction.reply({
          content: "❌ You cannot close this ticket.",
          ephemeral: true
        });
      }

      applicationSessions.delete(interaction.channel.id);

      await interaction.reply({
        content: "🔒 Ticket closing in 5 seconds..."
      });

      setTimeout(async () => {
        await interaction.channel
          .delete("Ticket closed")
          .catch(console.error);
      }, 5000);

      return;
    }

  } catch (error) {
    console.error("TICKET / INTERACTION ERROR:", error);

    const response = {
      content: "❌ An error occurred. Check the bot console.",
      ephemeral: true
    };

    if (interaction.deferred || interaction.replied) {
      await interaction.followUp(response).catch(() => {});
    } else if (interaction.isRepliable()) {
      await interaction.reply(response).catch(() => {});
    }
  }
});

client.login(process.env.TOKEN);



















