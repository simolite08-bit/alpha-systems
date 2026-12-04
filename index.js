

require("dotenv").config();

const fs = require("fs");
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

// ==================== CLIENT ====================

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// ==================== CONFIG ====================

const LOGO = "https://cdn.discordapp.com/attachments/1072710235023736913/1473375262199513250/alpha_roleplay.png.webp?ex=6b1253e4&is=6b110264&hm=5397cbb3a4bf50a4d2d5c92402bf21e433122a9eaf4294ac5bf95107e4c42b37&";

const BANNER = "https://cdn.discordapp.com/attachments/1221981689090412594/1578077994143064115/alpha-ticket-banner.png?ex=6b12e329&is=6b1191a9&hm=cfbd4ed8f266c7aece9d07b4d3f07167ca7131eceb5033253d44f961ca01cbca&";

const ALPHA_IMAGE = "https://cdn.discordapp.com/attachments/1578176513080299743/1578198975981555722/IMG_2352.png?ex=6b1353d5&is=6b120255&hm=a350a5c1742dbee2cdd6e5ddc26386036623879ca2ca2a2012fbeb662edefc90&";

const PLATFORM_IMAGE = "https://cdn.discordapp.com/attachments/1578176513080299743/1578224468826792076/43F3FC8E-04A2-4DB5-A2B9-2790E2ABB63E.png?ex=6b136b93&is=6b121a13&hm=388535ab0e6198c1c0f24a9d2c9626668ba9759c7e4568b169fa7ba6791e9777&";

const PURPLE = "#9B59B6";

// Roles
const STAFF_ROLE_ID = "1572779885813043221";
const GANG_ROLE_ID = "1574146390223757542";
const FACTION_ROLE_ID = "1574146125500387409";

const PC_ROLE_ID = "1578223233067389029";
const PHONE_ROLE_ID = "1578223283193516032";

const VOICE_CHANNEL_ID = "1572779988543996066";

// Panel access
const PANEL_ACCESS_USER_ID = "940959070758768760";
const PANEL_ACCESS_ROLE_ID = "1575286236246052976";

// Staff management role
const MANAGED_STAFF_ROLE_ID = "1572779885813043221";

// Optional security alert channel
const SECURITY_ALERT_CHANNEL_ID =
  process.env.SECURITY_ALERT_CHANNEL_ID || null;

// ==================== SECURITY SETTINGS ====================

const SECURITY_FILE = "./security-settings.json";

let securitySettings = {
  antiSpam: true,
  antiLink: false,
  antiRaid: true
};

try {
  if (fs.existsSync(SECURITY_FILE)) {
    const saved = JSON.parse(fs.readFileSync(SECURITY_FILE, "utf8"));
    securitySettings = {
      ...securitySettings,
      ...saved
    };
  }
} catch (error) {
  console.error("Security settings load error:", error);
}

function saveSecuritySettings() {
  try {
    fs.writeFileSync(
      SECURITY_FILE,
      JSON.stringify(securitySettings, null, 2)
    );
  } catch (error) {
    console.error("Security settings save error:", error);
  }
}

// ==================== TICKET CATEGORIES ====================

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

// ==================== APPLICATION QUESTIONS ====================

const gangQuestions = [
  {
    label: "Name RP",
    question: "شنو هو الاسم ديال الشخصية ديالك فـ RP؟"
  },
  {
    label: "Age IRL",
    question: "شحال فعمرك فالحياة الواقعية؟"
  },
  {
    label: "Name Gang",
    question: "شنو هو الاسم اللي بغيتي تعطي للعصابة ديالك؟"
  },
  {
    label: "Members +4",
    question: "شحال من واحد غادي يكون معاك فالعصابة؟ (خاص على الأقل 4 أعضاء)"
  },
  {
    label: "Color Bandana",
    question: "شنو هو اللون اللي بغيتي يكون خاص بالعصابة ديالك؟"
  },
  {
    label: "Story Gang",
    question: "عطينا القصة ديال العصابة ديالك، كيفاش تأسسات وشنو الهدف ديالها؟"
  }
];

const factionQuestions = [
  {
    label: "Name RP",
    question: "شنو هو الاسم ديال الشخصية ديالك فـ RP؟"
  },
  {
    label: "Age IRL",
    question: "شحال فعمرك فالحياة الواقعية؟"
  },
  {
    label: "Faction Name",
    question: "شنو هو الاسم اللي بغيتي تعطي للفاكسيون ديالك؟"
  }
];

const applicationSessions = new Map();
const spamTracker = new Map();
const raidTracker = new Map();

// ==================== HELPERS ====================

function isStaff(interaction) {
  if (!interaction.guild || !interaction.member) return false;

  if (interaction.guild.ownerId === interaction.user.id) {
    return true;
  }

  return interaction.member.roles?.cache?.has(STAFF_ROLE_ID) || false;
}

function canUsePanel(interaction) {
  if (!interaction.guild || !interaction.member) return false;

  if (interaction.guild.ownerId === interaction.user.id) {
    return true;
  }

  if (interaction.user.id === PANEL_ACCESS_USER_ID) {
    return true;
  }

  return interaction.member.roles?.cache?.has(PANEL_ACCESS_ROLE_ID) || false;
}

function canManageTicket(interaction) {
  if (isStaff(interaction)) return true;

  const topic = interaction.channel?.topic || "";

  if (
    topic.includes("| gang") &&
    interaction.member.roles.cache.has(GANG_ROLE_ID)
  ) {
    return true;
  }

  if (
    topic.includes("| faction") &&
    interaction.member.roles.cache.has(FACTION_ROLE_ID)
  ) {
    return true;
  }

  return false;
}

function makeEmbed(title, description) {
  return new EmbedBuilder()
    .setColor(PURPLE)
    .setTitle(title)
    .setDescription(description)
    .setThumbnail(LOGO)
    .setTimestamp();
}

function ticketButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("claim_ticket")
      .setLabel("Claim")
      .setEmoji("🙋")
      .setStyle(ButtonStyle.Primary),

    new ButtonBuilder()
      .setCustomId("close_ticket")
      .setLabel("Close")
      .setEmoji("🔒")
      .setStyle(ButtonStyle.Danger)
  );
}

function findUserTicket(guild, userId) {
  return guild.channels.cache.find(channel =>
    channel.type === ChannelType.GuildText &&
    channel.topic?.includes(`ticket-owner:${userId}`)
  );
}

function safeChannelName(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 25);
}

// ==================== APPLICATION TICKET ====================

async function createApplicationTicket(interaction, type) {
  const existing = findUserTicket(interaction.guild, interaction.user.id);

  if (existing) {
    return interaction.reply({
      content: `عندك تيكيت محلول من قبل: ${existing}`,
      ephemeral: true
    });
  }

  const isGang = type === "gang";
  const title = isGang ? "Gang Application" : "Faction Application";
  const questions = isGang ? gangQuestions : factionQuestions;

  const channel = await interaction.guild.channels.create({
    name: `${type}-${safeChannelName(interaction.user.username)}`,
    type: ChannelType.GuildText,
    topic: `ticket-owner:${interaction.user.id} | ${type}`,
    permissionOverwrites: [
      {
        id: interaction.guild.id,
        deny: [PermissionFlagsBits.ViewChannel]
      },
      {
        id: interaction.user.id,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory
        ]
      },
      {
        id: STAFF_ROLE_ID,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory
        ]
      },
      {
        id: isGang ? GANG_ROLE_ID : FACTION_ROLE_ID,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory
        ]
      },
      {
        id: client.user.id,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory,
          PermissionFlagsBits.ManageChannels
        ]
      }
    ]
  });

  applicationSessions.set(channel.id, {
    userId: interaction.user.id,
    type,
    questions,
    answers: [],
    index: 0
  });

  const intro = new EmbedBuilder()
    .setColor(PURPLE)
    .setTitle(title)
    .setDescription(
      `Salam ${interaction.user}\n\n` +
      `جاوب على الأسئلة واحد بواحد باش تكمل الطلب ديالك.\n` +
      `جاوب برسالة عادية داخل هاد التيكيت.`
    )
    .setThumbnail(LOGO)
    .setImage(BANNER);

  await channel.send({ embeds: [intro] });

  await channel.send({
    content: `**السؤال 1/${questions.length}:**\n${questions[0].question}`
  });

  await interaction.reply({
    content: `تم إنشاء الطلب ديالك: ${channel}`,
    ephemeral: true
  });
}

// ==================== COMMANDS ====================

const commands = [
  new SlashCommandBuilder()
    .setName("ticket-panel")
    .setDescription("Send the ticket panel"),

  new SlashCommandBuilder()
    .setName("platform-panel")
    .setDescription("Send the platform selection panel"),

  new SlashCommandBuilder()
    .setName("embed-message")
    .setDescription("Send a custom embed")
    .addStringOption(option =>
      option
        .setName("title")
        .setDescription("Embed title")
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName("description")
        .setDescription("Embed description")
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("panel")
    .setDescription("Open the ALPHA control panel")
].map(command => command.toJSON());

// ==================== VOICE CONNECTION ====================

async function connectToVoice() {
  try {
    const guild = client.guilds.cache.first();
    if (!guild) return;

    const channel = guild.channels.cache.get(VOICE_CHANNEL_ID);

    if (!channel || channel.type !== ChannelType.GuildVoice) {
      console.log("Voice channel not found.");
      return;
    }

    const connection = joinVoiceChannel({
      channelId: channel.id,
      guildId: guild.id,
      adapterCreator: guild.voiceAdapterCreator,
      selfDeaf: true,
      selfMute: true
    });

    await entersState(connection, VoiceConnectionStatus.Ready, 30_000);
    console.log("Connected to voice channel.");
  } catch (error) {
    console.error("Voice connection error:", error);
  }
}
// ==================== PANEL EMBEDS ====================

function mainPanelEmbed() {
  return new EmbedBuilder()
    .setColor(PURPLE)
    .setTitle("🌙 ALPHA ROLEPLAY | CONTROL PANEL")
    .setDescription(
      "Welcome to the ALPHA management panel.\n\n" +
      "اختار القسم اللي بغيتي تتحكم فيه من الأزرار لتحت."
    )
    .setThumbnail(LOGO)
    .setImage(BANNER)
    .setFooter({ text: "ALPHA SYSTEM BY LITE" });
}

function mainPanelButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("panel_moderation")
      .setLabel("Moderation")
      .setEmoji("🛡️")
      .setStyle(ButtonStyle.Primary),

    new ButtonBuilder()
      .setCustomId("panel_staff")
      .setLabel("Staff Management")
      .setEmoji("👥")
      .setStyle(ButtonStyle.Success),

    new ButtonBuilder()
      .setCustomId("panel_security")
      .setLabel("Security")
      .setEmoji("🔐")
      .setStyle(ButtonStyle.Secondary)
  );
}

function moderationButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("mod_warn")
      .setLabel("Warn")
      .setEmoji("⚠️")
      .setStyle(ButtonStyle.Secondary),

    new ButtonBuilder()
      .setCustomId("mod_timeout")
      .setLabel("Timeout")
      .setEmoji("⏳")
      .setStyle(ButtonStyle.Primary),

    new ButtonBuilder()
      .setCustomId("mod_kick")
      .setLabel("Kick")
      .setEmoji("👢")
      .setStyle(ButtonStyle.Danger),

    new ButtonBuilder()
      .setCustomId("mod_ban")
      .setLabel("Ban")
      .setEmoji("🔨")
      .setStyle(ButtonStyle.Danger)
  );
}

function staffButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("staff_add")
      .setLabel("Add Staff")
      .setEmoji("➕")
      .setStyle(ButtonStyle.Success),

    new ButtonBuilder()
      .setCustomId("staff_remove")
      .setLabel("Remove Staff")
      .setEmoji("➖")
      .setStyle(ButtonStyle.Danger)
  );
}

function securityButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("security_antispam")
      .setLabel(`Anti-Spam: ${securitySettings.antiSpam ? "ON" : "OFF"}`)
      .setEmoji("💬")
      .setStyle(securitySettings.antiSpam ? ButtonStyle.Success : ButtonStyle.Secondary),

    new ButtonBuilder()
      .setCustomId("security_antilink")
      .setLabel(`Anti-Link: ${securitySettings.antiLink ? "ON" : "OFF"}`)
      .setEmoji("🔗")
      .setStyle(securitySettings.antiLink ? ButtonStyle.Success : ButtonStyle.Secondary),

    new ButtonBuilder()
      .setCustomId("security_antiraid")
      .setLabel(`Anti-Raid: ${securitySettings.antiRaid ? "ON" : "OFF"}`)
      .setEmoji("🚨")
      .setStyle(securitySettings.antiRaid ? ButtonStyle.Success : ButtonStyle.Secondary)
  );
}

function securityEmbed() {
  return new EmbedBuilder()
    .setColor(PURPLE)
    .setTitle("🔐 ALPHA | SECURITY SYSTEM")
    .setDescription(
      `💬 **Anti-Spam:** ${securitySettings.antiSpam ? "🟢 Enabled" : "🔴 Disabled"}\n` +
      `🔗 **Anti-Link:** ${securitySettings.antiLink ? "🟢 Enabled" : "🔴 Disabled"}\n` +
      `🚨 **Anti-Raid:** ${securitySettings.antiRaid ? "🟢 Enabled" : "🔴 Disabled"}\n\n` +
      "استعمل الأزرار باش تشعل أو تطفي كل نظام."
    )
    .setThumbnail(LOGO);
}

// ==================== MODERATION MODALS ====================

function createModerationModal(type) {
  const names = {
    warn: "Warn Member",
    timeout: "Timeout Member",
    kick: "Kick Member",
    ban: "Ban Member"
  };

  const modal = new ModalBuilder()
    .setCustomId(`modal_${type}`)
    .setTitle(names[type]);

  const userInput = new TextInputBuilder()
    .setCustomId("target_id")
    .setLabel("Member ID")
    .setPlaceholder("Enter the member ID")
    .setStyle(TextInputStyle.Short)
    .setRequired(true);

  const reasonInput = new TextInputBuilder()
    .setCustomId("reason")
    .setLabel("Reason")
    .setPlaceholder("Enter the reason")
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(true);

  modal.addComponents(
    new ActionRowBuilder().addComponents(userInput),
    new ActionRowBuilder().addComponents(reasonInput)
  );

  if (type === "timeout") {
    const durationInput = new TextInputBuilder()
      .setCustomId("duration")
      .setLabel("Duration in minutes (max 40320)")
      .setPlaceholder("Example: 10")
      .setStyle(TextInputStyle.Short)
      .setRequired(true);

    modal.addComponents(
      new ActionRowBuilder().addComponents(durationInput)
    );
  }

  return modal;
}

function createStaffModal(action) {
  const modal = new ModalBuilder()
    .setCustomId(`modal_staff_${action}`)
    .setTitle(action === "add" ? "Add Staff Role" : "Remove Staff Role");

  const userInput = new TextInputBuilder()
    .setCustomId("target_id")
    .setLabel("Member ID")
    .setPlaceholder("Enter the member ID")
    .setStyle(TextInputStyle.Short)
    .setRequired(true);

  modal.addComponents(
    new ActionRowBuilder().addComponents(userInput)
  );

  return modal;
}

// ==================== PERMISSION CHECKS ====================

function isGuildOwner(member) {
  return member.guild.ownerId === member.id;
}

function canManageStaff(member) {
  return (
    isGuildOwner(member) ||
    member.permissions.has(PermissionFlagsBits.Administrator)
  );
}

function canActOnTarget(actor, target) {
  if (actor.id === target.id) return false;

  if (actor.guild.ownerId === actor.id) return true;

  if (target.id === actor.guild.ownerId) return false;

  return actor.roles.highest.comparePositionTo(target.roles.highest) > 0;
}

function botCanActOnTarget(guild, target) {
  const botMember = guild.members.me;
  if (!botMember) return false;

  if (target.id === guild.ownerId) return false;

  return botMember.roles.highest.comparePositionTo(target.roles.highest) > 0;
}

async function sendSecurityAlert(guild, message) {
  console.warn(`[ALPHA SECURITY] ${message}`);

  if (!SECURITY_ALERT_CHANNEL_ID) return;

  const channel = guild.channels.cache.get(SECURITY_ALERT_CHANNEL_ID);
  if (!channel || !channel.isTextBased()) return;

  try {
    await channel.send({
      embeds: [
        new EmbedBuilder()
          .setColor("#E74C3C")
          .setTitle("🚨 ALPHA SECURITY ALERT")
          .setDescription(message)
          .setTimestamp()
      ]
    });
  } catch (error) {
    console.error("Security alert error:", error);
  }
}

// ==================== SECURITY: ANTI-SPAM / ANTI-LINK ====================

client.on("messageCreate", async message => {
  if (!message.guild || message.author.bot) return;

  try {
    const member = message.member;
    if (!member) return;

    const trusted =
      member.permissions.has(PermissionFlagsBits.Administrator) ||
      member.roles.cache.has(STAFF_ROLE_ID);

    if (trusted) return;

    // Anti-Link
    if (securitySettings.antiLink) {
      const linkRegex = /(https?:\/\/|www\.|discord\.gg\/|discord\.com\/invite\/)/i;

      if (linkRegex.test(message.content)) {
        await message.delete().catch(() => {});

        const warning = await message.channel.send({
          content: `⚠️ ${message.author} الروابط ممنوعة فهاد السيرفر.`
        }).catch(() => null);

        if (warning) {
          setTimeout(() => warning.delete().catch(() => {}), 5000);
        }

        return;
      }
    }

    // Anti-Spam
    if (securitySettings.antiSpam) {
      const now = Date.now();
      const userKey = `${message.guild.id}_${message.author.id}`;

      let data = spamTracker.get(userKey);

      if (!data || now - data.start > 5000) {
        data = { start: now, count: 1, punished: false };
      } else {
        data.count++;
      }

      spamTracker.set(userKey, data);

      if (data.count > 5 && !data.punished) {
        data.punished = true;
        spamTracker.set(userKey, data);

        const botMember = message.guild.members.me;

        if (
          botMember &&
          botMember.permissions.has(PermissionFlagsBits.ModerateMembers) &&
          member.moderatable
        ) {
          await member.timeout(
            60 * 1000,
            "ALPHA Anti-Spam: More than 5 messages in 5 seconds"
          ).catch(() => {});
        }

        await message.channel.send({
          content: `🚨 ${message.author} تم رصد السبام.`
        }).catch(() => {});
      }
    }
  } catch (error) {
    console.error("Security message error:", error);
  }
});

// ==================== SECURITY: ANTI-RAID ====================

client.on("guildMemberAdd", async member => {
  if (!securitySettings.antiRaid) return;

  const now = Date.now();
  const guildId = member.guild.id;

  let data = raidTracker.get(guildId);

  if (!data || now - data.start > 10000) {
    data = { start: now, members: [] };
  }

  data.members.push(member.id);
  raidTracker.set(guildId, data);

  if (data.members.length >= 5) {
    await sendSecurityAlert(
      member.guild,
      `تم رصد دخول ${data.members.length} أعضاء خلال 10 ثواني. راجع الأعضاء الجدد وتأكد من سلامة السيرفر.`
    );

    raidTracker.set(guildId, {
      start: now,
      members: []
    });
  }
});

// ==================== READY EVENT ====================

client.once("ready", async () => {
  console.log(`${client.user.tag} is online.`);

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
    const guild = client.guilds.cache.first();

    if (guild) {
      const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);

      await rest.put(
        Routes.applicationGuildCommands(client.user.id, guild.id),
        { body: commands }
      );

      console.log("Slash commands registered.");
    }
  } catch (error) {
    console.error("Slash command registration error:", error);
  }

  await connectToVoice();
});
// ==================== MESSAGE CREATE: APPLICATIONS + AUTO REPLIES ====================

client.on("messageCreate", async message => {
  if (!message.guild || message.author.bot) return;

  // Application questions
  const session = applicationSessions.get(message.channel.id);

  if (session && message.author.id === session.userId) {
    const answer = message.content.trim();

    if (!answer || answer.length > 1000) {
      return message.reply("الجواب خاصو يكون بين حرف واحد و1000 حرف.");
    }

    const currentQuestion = session.questions[session.index];

    // Minimum gang members check
    if (session.type === "gang" && currentQuestion.label === "Members +4") {
      const membersCount = parseInt(answer, 10);

      if (Number.isNaN(membersCount) || membersCount < 4) {
        return message.reply(
          "خاص العصابة يكون فيها على الأقل 4 أعضاء. عاود جاوب."
        );
      }
    }

    session.answers.push({
      label: currentQuestion.label,
      answer
    });

    session.index++;

    if (session.index < session.questions.length) {
      const nextQuestion = session.questions[session.index];

      return message.channel.send({
        content:
          `**السؤال ${session.index + 1}/${session.questions.length}:**\n` +
          nextQuestion.question
      });
    }

    const applicationEmbed = new EmbedBuilder()
      .setColor(PURPLE)
      .setTitle(
        session.type === "gang"
          ? "🌆 NEW GANG APPLICATION"
          : "🏛️ NEW FACTION APPLICATION"
      )
      .setDescription(`Application submitted by ${message.author}`)
      .setThumbnail(LOGO)
      .setTimestamp();

    for (const item of session.answers) {
      applicationEmbed.addFields({
        name: item.label,
        value: item.answer.slice(0, 1024)
      });
    }

    const managementRole =
      session.type === "gang" ? GANG_ROLE_ID : FACTION_ROLE_ID;

    await message.channel.send({
      content: `<@&${STAFF_ROLE_ID}> <@&${managementRole}>`,
      embeds: [applicationEmbed],
      components: [ticketButtons()]
    });

    await message.channel.send(
      "✅ تم إرسال الطلب ديالك بنجاح. تسنى رد الإدارة."
    );

    applicationSessions.delete(message.channel.id);
    return;
  }

  // ALPHA automatic reply
  if (message.content.toLowerCase().includes("alpha")) {
    const embed = new EmbedBuilder()
      .setColor(PURPLE)
      .setTitle("🏆 ALPHA is the best server")
      .setImage(ALPHA_IMAGE);

    await message.reply({ embeds: [embed] }).catch(() => {});
  }

  const text = message.content.toLowerCase();

  if (text.includes("tchino")) {
    await message.reply("jawn everyday").catch(() => {});
  }

  if (text.includes("lite")) {
    await message.reply("KIT5ara ltichino ma ladimns").catch(() => {});
  }

  if (text.includes("konan")) {
    await message.reply("ba9i mtl9o leh wify").catch(() => {});
  }

  if (text.includes("monsif")) {
    await message.reply("5lato sahbto").catch(() => {});
  }
});

// ==================== INTERACTION CREATE ====================

client.on("interactionCreate", async interaction => {
  try {

    // ==================== SLASH COMMANDS ====================

    if (interaction.isChatInputCommand()) {

      if (interaction.commandName === "panel") {
        if (!canUsePanel(interaction)) {
          return interaction.reply({
            content: "❌ ما عندكش الصلاحية باش تستعمل هاد اللوحة.",
            ephemeral: true
          });
        }

        return interaction.reply({
          embeds: [mainPanelEmbed()],
          components: [mainPanelButtons()],
          ephemeral: true
        });
      }

      if (!isStaff(interaction)) {
        return interaction.reply({
          content: "❌ ما عندكش الصلاحية.",
          ephemeral: true
        });
      }

      // Ticket panel
      if (interaction.commandName === "ticket-panel") {
        const embed = new EmbedBuilder()
          .setColor(PURPLE)
          .setTitle("🎫 ALPHA ROLEPLAY | SUPPORT")
          .setDescription(
            "Welcome to ALPHA ROLEPLAY support.\n\n" +
            "اختار نوع التيكيت ديالك من الأزرار لتحت."
          )
          .setThumbnail(LOGO)
          .setImage(BANNER);

        const row1 = new ActionRowBuilder();

        for (const [key, category] of Object.entries(categories).slice(0, 5)) {
          row1.addComponents(
            new ButtonBuilder()
              .setCustomId(`ticket_${key}`)
              .setLabel(category.name)
              .setEmoji(category.emoji)
              .setStyle(ButtonStyle.Secondary)
          );
        }

        const row2 = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId("ticket_donate")
            .setLabel("Donate")
            .setEmoji("💎")
            .setStyle(ButtonStyle.Secondary),

          new ButtonBuilder()
            .setCustomId("application_gang")
            .setLabel("Gang Application")
            .setEmoji("🔫")
            .setStyle(ButtonStyle.Primary),

          new ButtonBuilder()
            .setCustomId("application_faction")
            .setLabel("Faction Application")
            .setEmoji("🏛️")
            .setStyle(ButtonStyle.Primary)
        );

        return interaction.reply({
          embeds: [embed],
          components: [row1, row2]
        });
      }

      // Platform panel
      if (interaction.commandName === "platform-panel") {
        const embed = new EmbedBuilder()
          .setColor(PURPLE)
          .setTitle("🎮 CHOOSE YOUR PLATFORM")
          .setDescription(
            "اختار المنصة اللي كتستعمل باش تلعب ALPHA ROLEPLAY."
          )
          .setImage(PLATFORM_IMAGE);

        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId("platform_pc")
            .setLabel("PC")
            .setEmoji("💻")
            .setStyle(ButtonStyle.Primary),

          new ButtonBuilder()
            .setCustomId("platform_phone")
            .setLabel("Phone")
            .setEmoji("📱")
            .setStyle(ButtonStyle.Success)
        );

        return interaction.reply({
          embeds: [embed],
          components: [row]
        });
      }

      // Custom embed
      if (interaction.commandName === "embed-message") {
        const title = interaction.options.getString("title");
        const description = interaction.options.getString("description");

        const embed = new EmbedBuilder()
          .setColor(PURPLE)
          .setTitle(title)
          .setDescription(description)
          .setThumbnail(LOGO)
          .setTimestamp();

        return interaction.reply({ embeds: [embed] });
      }
    }

    // ==================== BUTTONS ====================

    if (interaction.isButton()) {
      const id = interaction.customId;

      // Panel permission
      if (
        id.startsWith("panel_") ||
        id.startsWith("mod_") ||
        id.startsWith("staff_") ||
        id.startsWith("security_")
      ) {
        if (!canUsePanel(interaction)) {
          return interaction.reply({
            content: "❌ ما عندكش الصلاحية.",
            ephemeral: true
          });
        }
      }

      // Main panel sections
      if (id === "panel_moderation") {
        return interaction.reply({
          embeds: [
            makeEmbed(
              "🛡️ MODERATION",
              "اختار العملية اللي بغيتي تدير."
            )
          ],
          components: [moderationButtons()],
          ephemeral: true
        });
      }

      if (id === "panel_staff") {
        return interaction.reply({
          embeds: [
            makeEmbed(
              "👥 STAFF MANAGEMENT",
              "تقدر تزيد أو تحيد رتبة Staff من الأعضاء.\n\n" +
              "هاد العملية متاحة غير لمالك السيرفر أو Administrator."
            )
          ],
          components: [staffButtons()],
          ephemeral: true
        });
      }

      if (id === "panel_security") {
        return interaction.reply({
          embeds: [securityEmbed()],
          components: [securityButtons()],
          ephemeral: true
        });
      }

      // Moderation modal buttons
      if (id === "mod_warn") {
        return interaction.showModal(createModerationModal("warn"));
      }

      if (id === "mod_timeout") {
        return interaction.showModal(createModerationModal("timeout"));
      }

      if (id === "mod_kick") {
        return interaction.showModal(createModerationModal("kick"));
      }

      if (id === "mod_ban") {
        return interaction.showModal(createModerationModal("ban"));
      }

      // Staff management buttons
      if (id === "staff_add" || id === "staff_remove") {
        if (!canManageStaff(interaction.member)) {
          return interaction.reply({
            content: "❌ هاد العملية خاصة بمالك السيرفر أو Administrator.",
            ephemeral: true
          });
        }

        return interaction.showModal(
          createStaffModal(id === "staff_add" ? "add" : "remove")
        );
      }

      // Security switches
      if (id === "security_antispam") {
        securitySettings.antiSpam = !securitySettings.antiSpam;
        saveSecuritySettings();

        return interaction.update({
          embeds: [securityEmbed()],
          components: [securityButtons()]
        });
      }

      if (id === "security_antilink") {
        securitySettings.antiLink = !securitySettings.antiLink;
        saveSecuritySettings();

        return interaction.update({
          embeds: [securityEmbed()],
          components: [securityButtons()]
        });
      }

      if (id === "security_antiraid") {
        securitySettings.antiRaid = !securitySettings.antiRaid;
        saveSecuritySettings();

        return interaction.update({
          embeds: [securityEmbed()],
          components: [securityButtons()]
        });
      }

      // Gang / Faction applications
      if (id === "application_gang") {
        return createApplicationTicket(interaction, "gang");
      }

      if (id === "application_faction") {
        return createApplicationTicket(interaction, "faction");
      }

      // Platform roles
      if (id === "platform_pc" || id === "platform_phone") {
        const member = await interaction.guild.members.fetch(
          interaction.user.id
        );

        const botMember = interaction.guild.members.me;

        if (
          !botMember.permissions.has(PermissionFlagsBits.ManageRoles)
        ) {
          return interaction.reply({
            content: "❌ البوت خاصو صلاحية Manage Roles.",
            ephemeral: true
          });
        }

        const selectedRoleId =
          id === "platform_pc" ? PC_ROLE_ID : PHONE_ROLE_ID;

        const oppositeRoleId =
          id === "platform_pc" ? PHONE_ROLE_ID : PC_ROLE_ID;

        const selectedRole = interaction.guild.roles.cache.get(selectedRoleId);
        const oppositeRole = interaction.guild.roles.cache.get(oppositeRoleId);

        if (!selectedRole) {
          return interaction.reply({
            content: "❌ الرتبة المطلوبة ما لقاهاش البوت.",
            ephemeral: true
          });
        }

        if (
          selectedRole.position >= botMember.roles.highest.position ||
          (oppositeRole &&
            oppositeRole.position >= botMember.roles.highest.position)
        ) {
          return interaction.reply({
            content: "❌ خاص رتبة البوت تكون فوق رتب المنصة.",
            ephemeral: true
          });
        }

        if (oppositeRole && member.roles.cache.has(oppositeRoleId)) {
          await member.roles.remove(oppositeRole);
        }

        if (!member.roles.cache.has(selectedRoleId)) {
          await member.roles.add(selectedRole);
        }

        return interaction.reply({
          content: `✅ تم اختيار ${id === "platform_pc" ? "PC" : "Phone"} بنجاح.`,
          ephemeral: true
        });
      }

      // Ticket category buttons
      if (id.startsWith("ticket_")) {
        const key = id.replace("ticket_", "");
        const category = categories[key];

        if (!category) return;

        const existing = findUserTicket(
          interaction.guild,
          interaction.user.id
        );

        if (existing) {
          return interaction.reply({
            content: `عندك تيكيت محلول من قبل: ${existing}`,
            ephemeral: true
          });
        }

        const modal = new ModalBuilder()
          .setCustomId(`ticket_modal_${key}`)
          .setTitle(category.name);

        const answerInput = new TextInputBuilder()
          .setCustomId("answer")
          .setLabel("Describe your request")
          .setPlaceholder(category.question)
          .setStyle(TextInputStyle.Paragraph)
          .setRequired(true)
          .setMaxLength(1000);

        const evidenceInput = new TextInputBuilder()
          .setCustomId("evidence")
          .setLabel("Evidence / Screenshot link (optional)")
          .setPlaceholder("Paste a link or write None")
          .setStyle(TextInputStyle.Short)
          .setRequired(false)
          .setMaxLength(500);

        modal.addComponents(
          new ActionRowBuilder().addComponents(answerInput),
          new ActionRowBuilder().addComponents(evidenceInput)
        );

        return interaction.showModal(modal);
      }

      // Claim ticket
      if (id === "claim_ticket") {
        if (!canManageTicket(interaction)) {
          return interaction.reply({
            content: "❌ ما عندكش الصلاحية باش تشد هاد التيكيت.",
            ephemeral: true
          });
        }

        const messages = await interaction.channel.messages.fetch({
          limit: 20
        });

        const alreadyClaimed = messages.some(message =>
          message.embeds.some(embed =>
            embed.fields?.some(field => field.name === "Claimed by")
          )
        );

        if (alreadyClaimed) {
          return interaction.reply({
            content: "⚠️ هاد التيكيت راه تشد من قبل.",
            ephemeral: true
          });
        }

        const claimEmbed = new EmbedBuilder()
          .setColor(PURPLE)
          .setDescription(`🙋 Ticket claimed by ${interaction.user}`)
          .addFields({
            name: "Claimed by",
            value: `${interaction.user}`
          })
          .setTimestamp();

        return interaction.reply({ embeds: [claimEmbed] });
      }

      // Close ticket
      if (id === "close_ticket") {
        const topic = interaction.channel.topic || "";
        const ownerMatch = topic.match(/ticket-owner:(\d+)/);
        const ownerId = ownerMatch ? ownerMatch[1] : null;

        const isOwner = ownerId === interaction.user.id;

        if (!isOwner && !canManageTicket(interaction)) {
          return interaction.reply({
            content: "❌ ما عندكش الصلاحية باش تسد هاد التيكيت.",
            ephemeral: true
          });
        }

        await interaction.reply({
          content: "🔒 غادي يتسد التيكيت من بعد 5 ثواني."
        });

        setTimeout(() => {
          interaction.channel.delete().catch(() => {});
        }, 5000);

        return;
      }
    }

    // ==================== MODALS ====================

    if (interaction.isModalSubmit()) {
      const id = interaction.customId;

      // Moderation forms
      if (id.startsWith("modal_") && !id.startsWith("modal_staff_")) {
        if (!canUsePanel(interaction)) {
          return interaction.reply({
            content: "❌ ما عندكش الصلاحية.",
            ephemeral: true
          });
        }

        const type = id.replace("modal_", "");
        const targetId = interaction.fields.getTextInputValue("target_id").trim();
        const reason = interaction.fields.getTextInputValue("reason").trim();

        const permissions = {
          warn: null,
          timeout: PermissionFlagsBits.ModerateMembers,
          kick: PermissionFlagsBits.KickMembers,
          ban: PermissionFlagsBits.BanMembers
        };

        if (!Object.prototype.hasOwnProperty.call(permissions, type)) {
          return interaction.reply({
            content: "❌ نوع العملية غير معروف.",
            ephemeral: true
          });
        }

        const requiredPermission = permissions[type];

        if (
          requiredPermission &&
          !interaction.member.permissions.has(requiredPermission)
        ) {
          return interaction.reply({
            content: "❌ ما عندكش صلاحية Discord اللازمة لهاد العملية.",
            ephemeral: true
          });
        }

        const botMember = interaction.guild.members.me;

        if (
          type === "timeout" &&
          !botMember.permissions.has(PermissionFlagsBits.ModerateMembers)
        ) {
          return interaction.reply({
            content: "❌ البوت خاصو Moderate Members.",
            ephemeral: true
          });
        }

        if (
          type === "kick" &&
          !botMember.permissions.has(PermissionFlagsBits.KickMembers)
        ) {
          return interaction.reply({
            content: "❌ البوت خاصو Kick Members.",
            ephemeral: true
          });
        }

        if (
          type === "ban" &&
          !botMember.permissions.has(PermissionFlagsBits.BanMembers)
        ) {
          return interaction.reply({
            content: "❌ البوت خاصو Ban Members.",
            ephemeral: true
          });
        }

        const target = await interaction.guild.members
          .fetch(targetId)
          .catch(() => null);

        if (!target) {
          return interaction.reply({
            content: "❌ ما لقيتش هاد العضو فالسيرفر.",
            ephemeral: true
          });
        }

        if (!canActOnTarget(interaction.member, target)) {
          return interaction.reply({
            content: "❌ ما تقدرش تدير هاد العملية على عضو عندو رتبة مساوية أو أعلى منك.",
            ephemeral: true
          });
        }

        if (
          type !== "warn" &&
          !botCanActOnTarget(interaction.guild, target)
        ) {
          return interaction.reply({
            content: "❌ رتبة البوت خاصها تكون فوق رتبة العضو.",
            ephemeral: true
          });
        }

        // Warn
        if (type === "warn") {
          const warnEmbed = new EmbedBuilder()
            .setColor("#E67E22")
            .setTitle("⚠️ ALPHA ROLEPLAY | WARNING")
            .setDescription(
              `You have received a warning in **${interaction.guild.name}**.\n\n` +
              `**Reason:** ${reason}\n` +
              `**Moderator:** ${interaction.user.tag}`
            )
            .setTimestamp();

          await target.send({ embeds: [warnEmbed] }).catch(() => {});

          return interaction.reply({
            content: `⚠️ تم إرسال Warn إلى ${target.user.tag}.`,
            ephemeral: true
          });
        }

        // Timeout
        if (type === "timeout") {
          const durationText =
            interaction.fields.getTextInputValue("duration").trim();

          const duration = Number(durationText);

          if (
            !Number.isInteger(duration) ||
            duration < 1 ||
            duration > 40320
          ) {
            return interaction.reply({
              content: "❌ المدة خاصها تكون من 1 حتى 40320 دقيقة.",
              ephemeral: true
            });
          }

          await target.timeout(duration * 60 * 1000, reason);

          return interaction.reply({
            content: `⏳ تم إعطاء Timeout لـ ${target.user.tag} لمدة ${duration} دقيقة.\n**Reason:** ${reason}`,
            ephemeral: true
          });
        }

        // Kick
        if (type === "kick") {
          if (!target.kickable) {
            return interaction.reply({
              content: "❌ البوت ما قادرش يطرد هاد العضو.",
              ephemeral: true
            });
          }

          await target.kick(reason);

          return interaction.reply({
            content: `👢 تم طرد العضو ${target.user.tag}.\n**Reason:** ${reason}`,
            ephemeral: true
          });
        }

        // Ban
        if (type === "ban") {
          if (!target.bannable) {
            return interaction.reply({
              content: "❌ البوت ما قادرش يدير Ban لهاد العضو.",
              ephemeral: true
            });
          }

          await target.ban({ reason });

          return interaction.reply({
            content: `🔨 تم حظر العضو ${target.user.tag}.\n**Reason:** ${reason}`,
            ephemeral: true
          });
        }
      }

      // Staff management forms
      if (id === "modal_staff_add" || id === "modal_staff_remove") {
        if (!canUsePanel(interaction)) {
          return interaction.reply({
            content: "❌ ما عندكش الصلاحية.",
            ephemeral: true
          });
        }

        if (!canManageStaff(interaction.member)) {
          return interaction.reply({
            content: "❌ هاد العملية خاصة بمالك السيرفر أو Administrator.",
            ephemeral: true
          });
        }

        const targetId = interaction.fields
          .getTextInputValue("target_id")
          .trim();

        const target = await interaction.guild.members
          .fetch(targetId)
          .catch(() => null);

        if (!target) {
          return interaction.reply({
            content: "❌ ما لقيتش هاد العضو فالسيرفر.",
            ephemeral: true
          });
        }

        const role = interaction.guild.roles.cache.get(
          MANAGED_STAFF_ROLE_ID
        );

        if (!role) {
          return interaction.reply({
            content: "❌ ما لقيتش رتبة Staff.",
            ephemeral: true
          });
        }

        const botMember = interaction.guild.members.me;

        if (
          !botMember.permissions.has(PermissionFlagsBits.ManageRoles) ||
          role.position >= botMember.roles.highest.position
        ) {
          return interaction.reply({
            content: "❌ البوت خاصو Manage Roles ورتبتو تكون فوق رتبة Staff.",
            ephemeral: true
          });
        }

        if (id === "modal_staff_add") {
          if (target.roles.cache.has(role.id)) {
            return interaction.reply({
              content: "هاد العضو عندو رتبة Staff من قبل.",
              ephemeral: true
            });
          }

          await target.roles.add(role);

          return interaction.reply({
            content: `✅ تمت إضافة رتبة Staff إلى ${target.user.tag}.`,
            ephemeral: true
          });
        }

        if (id === "modal_staff_remove") {
          if (!target.roles.cache.has(role.id)) {
            return interaction.reply({
              content: "هاد العضو ما عندوش رتبة Staff.",
              ephemeral: true
            });
          }

          await target.roles.remove(role);

          return interaction.reply({
            content: `✅ تمت إزالة رتبة Staff من ${target.user.tag}.`,
            ephemeral: true
          });
        }
      }

      // Ticket modal submission
      if (id.startsWith("ticket_modal_")) {
        const key = id.replace("ticket_modal_", "");
        const category = categories[key];

        if (!category) return;

        const existing = findUserTicket(
          interaction.guild,
          interaction.user.id
        );

        if (existing) {
          return interaction.reply({
            content: `عندك تيكيت محلول من قبل: ${existing}`,
            ephemeral: true
          });
        }

        const answer = interaction.fields.getTextInputValue("answer");
        const evidence =
          interaction.fields.getTextInputValue("evidence") || "None";

        const channel = await interaction.guild.channels.create({
          name: `ticket-${safeChannelName(interaction.user.username)}`,
          type: ChannelType.GuildText,
          topic: `ticket-owner:${interaction.user.id} | ${key}`,
          permissionOverwrites: [
            {
              id: interaction.guild.id,
              deny: [PermissionFlagsBits.ViewChannel]
            },
            {
              id: interaction.user.id,
              allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.ReadMessageHistory
              ]
            },
            {
              id: STAFF_ROLE_ID,
              allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.ReadMessageHistory
              ]
            },
            {
              id: client.user.id,
              allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.ReadMessageHistory,
                PermissionFlagsBits.ManageChannels
              ]
            }
          ]
        });

        const ticketEmbed = new EmbedBuilder()
          .setColor(PURPLE)
          .setTitle(`${category.emoji} ${category.name}`)
          .setDescription(
            `**Opened by:** ${interaction.user}\n\n` +
            `**Request:**\n${answer}\n\n` +
            `**Evidence:**\n${evidence}`
          )
          .setThumbnail(LOGO)
          .setImage(BANNER)
          .setTimestamp();

        await channel.send({
          content: `${interaction.user} <@&${STAFF_ROLE_ID}>`,
          embeds: [ticketEmbed],
          components: [ticketButtons()]
        });

        return interaction.reply({
          content: `✅ تم إنشاء التيكيت ديالك: ${channel}`,
          ephemeral: true
        });
      }
    }

  } catch (error) {
    console.error("Interaction error:", error);

    const errorMessage =
      "❌ وقع خطأ أثناء تنفيذ العملية. تأكد من صلاحيات البوت والرتب.";

    if (interaction.deferred || interaction.replied) {
      await interaction.followUp({
        content: errorMessage,
        ephemeral: true
      }).catch(() => {});
    } else {
      await interaction.reply({
        content: errorMessage,
        ephemeral: true
      }).catch(() => {});
    }
  }
});

// ==================== LOGIN ====================

if (!process.env.TOKEN) {
  console.error("❌ TOKEN is missing from .env file.");
} else {
  client.login(process.env.TOKEN);
}

















