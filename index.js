





require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  ChannelType,
  PermissionsBitField: P,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

const OWNER_ID = process.env.OWNER_ID;
const PREFIX = "!";

const F = P.Flags;

// =====================================
// 1. ROLES - 40 ROLES
// =====================================

const roles = [
  ["President", "#FF0000"],
  ["Founder", "#FFD700"],
  ["Head Admin", "#E74C3C"],
  ["Admin", "#E67E22"],
  ["Senior Admin", "#D35400"],
  ["Junior Admin", "#F39C12"],
  ["Trial Admin", "#F1C40F"],
  ["Moderator", "#3498DB"],
  ["Helper", "#2ECC71"],
  ["Staff", "#95A5A6"],

  ["T.Management", "#8E44AD"],
  ["T.Administration", "#9B59B6"],
  ["T.Moderation", "#2980B9"],
  ["T.Support", "#1ABC9C"],
  ["T.Ticket", "#16A085"],
  ["T.Recruitment", "#27AE60"],
  ["T.Events", "#F1C40F"],
  ["T.Media", "#E84393"],
  ["T.Development", "#34495E"],
  ["T.Security", "#C0392B"],
  ["T.Partnership", "#3498DB"],
  ["T.Design", "#E056FD"],
  ["T.Content", "#6C5CE7"],
  ["T.Community", "#00B894"],
  ["T.Logs", "#7F8C8D"],
  ["T.Giveaways", "#F39C12"],

  ["Content Creator", "#E84393"],
  ["Streamer", "#9146FF"],
  ["YouTuber", "#FF0000"],
  ["Partner", "#3498DB"],
  ["Server Booster", "#FF73FA"],
  ["VIP", "#F1C40F"],
  ["Premium", "#9B59B6"],
  ["Supporter", "#2ECC71"],
  ["Accept Staff", "#00CEC9"],
  ["Whitelisted", "#27AE60"],
  ["Verified", "#3498DB"],
  ["Member", "#BDC3C7"],
  ["Muted", "#555555"],
  ["Bots", "#7289DA"],
];

// =====================================
// 2. ROLE PERMISSIONS
// =====================================

function getRolePermissions(name) {
  if (name === "President") {
    return [F.Administrator];
  }

  if (name === "Founder") {
    return [
      F.ManageGuild,
      F.ManageChannels,
      F.ManageRoles,
      F.ViewAuditLog,
      F.ManageMessages,
      F.ModerateMembers,
      F.KickMembers,
      F.BanMembers,
    ];
  }

  if (name === "Head Admin") {
    return [
      F.ManageChannels,
      F.ViewAuditLog,
      F.ManageMessages,
      F.ModerateMembers,
      F.KickMembers,
      F.BanMembers,
    ];
  }

  if (name === "Admin") {
    return [
      F.ManageMessages,
      F.ModerateMembers,
      F.KickMembers,
      F.ViewAuditLog,
    ];
  }

  if (name === "Senior Admin") {
    return [
      F.ManageMessages,
      F.ModerateMembers,
      F.KickMembers,
    ];
  }

  if (["Junior Admin", "Trial Admin"].includes(name)) {
    return [
      F.ManageMessages,
      F.ModerateMembers,
    ];
  }

  if (name === "Moderator") {
    return [
      F.ManageMessages,
      F.ModerateMembers,
    ];
  }

  return [];
}

// =====================================
// 3. ROLE GROUPS
// =====================================

const adminRoles = [
  "President",
  "Founder",
  "Head Admin",
  "Admin",
  "Senior Admin",
  "Junior Admin",
  "Trial Admin",
  "Moderator",
  "Helper",
  "Staff",
];

const teamRoles = roles
  .map((r) => r[0])
  .filter((name) => name.startsWith("T."));

const managementRoles = [
  "President",
  "Founder",
  "Head Admin",
  "Admin",
  "Senior Admin",
  "Junior Admin",
  "Trial Admin",
  "Moderator",
  "Helper",
  "Staff",
  ...teamRoles,
];

const privateVoiceRoles = [
  "President",
  "Founder",
  "Head Admin",
  "Admin",
  "Senior Admin",
  "VIP",
  "Premium",
];

// =====================================
// 4. SERVER CHANNEL STRUCTURE
// =====================================

const categories = [
  {
    name: "Administration",
    access: "staff",
    channels: [
      "staff-chat",
      "staff-management",
      "staff-announcement",
      "staff-commands",
      "admin-logs",
      "mod-logs",
      "security-logs",
      "message-logs",
      "voice-logs",
      "member-logs",
      "reports",
      "staff-application",
      "admin-meeting",
    ],
  },

  {
    name: "Partners",
    access: "member",
    channels: [
      "🤝・apex-store",
      "🤝・mta-partners",
    ],
  },

  {
    name: "Important",
    access: "member",
    channels: [
      "🌍・about-us",
      "📢・announcements",
      "🔮・supporters",
      "🍀・pick-a-role",
      "📚・mta-rules",
      "📕・discord-rules",
      "⚖️・punishments",
      "🎁・giveaways",
      "🏛️・apply-staff",
      "📁・archive",
      "🎥・content-creators",
    ],
  },

  {
    name: "MTA ROLEPLAY",
    access: "member",
    channels: [
      "🔔・server-announcements",
      "🔄・server-status",
      "📜・server-information",
      "📖・server-guide",
      "🗺️・server-features",
      "📌・how-to-connect",
      "💻・download-mta",
      "🔄・game-updates",
      "🚨・report-player",
      "💡・player-suggestions",
      "🎊・events",
      "🖼️・screenshots",
      "🎬・videos",
      "🖥️・development-logs",
    ],
  },

  {
    name: "Meeting Place",
    access: "member",
    channels: [
      "📡・meeting-chat",
      "Meeting General",
    ],
  },

  {
    name: "Private Voice",
    access: "private",
    channels: [
      "✨・Very Important People",
      "🏡・Family 1",
      "🏡・Family 2",
      "🏡・Family 3",
      "DGST",
    ],
  },

  {
    name: "Chilling",
    access: "member",
    channels: [
      "⚠️・Join To Make Your Voice",
      "🔊・Voice 1",
      "🔊・Voice 2",
      "🔊・Voice 3",
      "🔊・Voice 4",
    ],
  },

  {
    name: "General",
    access: "member",
    channels: [
      "💬・general-chat",
      "🤖・bot-commands",
      "📸・media",
      "💡・suggestions",
      "❓・questions",
    ],
  },

  {
    name: "Contact Support",
    access: "member",
    channels: [
      "🛑・banned-players",
      "🛑・wanted-players",
      "🎫・create-ticket",
      "📞・Waiting Help",
      "💡・Support Room 1",
      "💡・Support Room 2",
    ],
  },

  {
    name: "Sleeping",
    access: "member",
    channels: [
      "😴・AFK",
    ],
  },
];

// =====================================
// 5. PERMISSION OVERWRITES
// =====================================

function makeOverwrites(guild, botId, access, roleMap) {
  const overwrites = [
    {
      id: guild.roles.everyone.id,
      deny: [F.ViewChannel],
    },
    {
      id: botId,
      allow: [
        F.ViewChannel,
        F.ReadMessageHistory,
        F.SendMessages,
        F.ManageChannels,
      ],
    },
  ];

  let allowedRoles = [];

  if (access === "member") {
    allowedRoles = ["Member"];
  }

  if (access === "staff") {
    allowedRoles = managementRoles;
  }

  if (access === "private") {
    allowedRoles = privateVoiceRoles;
  }

  for (const name of allowedRoles) {
    const role = roleMap.get(name);
    if (!role) continue;

    overwrites.push({
      id: role.id,
      allow: [
        F.ViewChannel,
        F.ReadMessageHistory,
        F.SendMessages,
        F.Connect,
        F.Speak,
        F.UseApplicationCommands,
      ],
    });
  }

  return overwrites;
}

// =====================================
// 6. READ-ONLY CHANNELS
// =====================================

const readOnlyChannels = [
  "🌍・about-us",
  "📢・announcements",
  "📚・mta-rules",
  "📕・discord-rules",
  "⚖️・punishments",
  "🔔・server-announcements",
  "🔄・server-status",
  "📜・server-information",
  "📖・server-guide",
  "🗺️・server-features",
  "💻・download-mta",
  "🔄・game-updates",
];

// =====================================
// 7. BUILD SERVER
// =====================================

async function rebuildServer(guild, statusMessage) {
  const botMember = await guild.members.fetchMe();

  if (!botMember.permissions.has(F.ManageChannels)) {
    throw new Error("Bot needs Manage Channels permission.");
  }

  if (!botMember.permissions.has(F.ManageRoles)) {
    throw new Error("Bot needs Manage Roles permission.");
  }

  // Protect roles assigned to bots, including Xenon.
  await guild.members.fetch();

  const protectedRoleIds = new Set();

  for (const member of guild.members.cache.values()) {
    if (member.user.bot) {
      for (const role of member.roles.cache.values()) {
        protectedRoleIds.add(role.id);
      }
    }
  }

  // Save bot's highest role position.
  const botRoleId = botMember.roles.highest.id;

  await statusMessage.edit("⏳ Deleting old channels...");

  // Delete old channels.
  const oldChannels = [...guild.channels.cache.values()];

  for (const channel of oldChannels) {
    try {
      await channel.delete("MTA RP server rebuild");
    } catch (error) {
      console.log("Channel skipped:", channel.name, error.message);
    }
  }

  await statusMessage.edit("⏳ Removing manageable old roles...");

  // Delete old roles, but protect bot roles and managed roles.
  const oldRoles = await guild.roles.fetch();

  for (const role of oldRoles.values()) {
    if (role.id === guild.id) continue;
    if (role.managed) continue;
    if (protectedRoleIds.has(role.id)) continue;

    const currentBotMember = await guild.members.fetchMe();

    if (role.position >= currentBotMember.roles.highest.position) {
      continue;
    }

    try {
      await role.delete("MTA RP server rebuild");
    } catch (error) {
      console.log("Role skipped:", role.name, error.message);
    }
  }

  await statusMessage.edit("⏳ Creating 40 roles...");

  // Create new roles.
  const roleMap = new Map();

  for (const [name, color] of roles) {
    const role = await guild.roles.create({
      name,
      color,
      permissions: getRolePermissions(name),
      mentionable: false,
      hoist: adminRoles.includes(name),
      reason: "MTA RP server setup",
    });

    roleMap.set(name, role);
  }

  // Put roles in the agreed order below the bot role.
  const refreshedBot = await guild.members.fetchMe();
  const topPosition = refreshedBot.roles.highest.position;

  const positions = roles.map(([name], index) => ({
    role: roleMap.get(name).id,
    position: topPosition - index - 1,
  }));

  try {
    await guild.roles.setPositions(positions);
  } catch (error) {
    console.log("Role position warning:", error.message);
  }

  await statusMessage.edit("⏳ Creating verification system...");

  // Verification category.
  const verifyCategory = await guild.channels.create({
    name: "START HERE",
    type: ChannelType.GuildCategory,
    permissionOverwrites: [
      {
        id: guild.roles.everyone.id,
        deny: [F.ViewChannel],
      },
      {
        id: botMember.id,
        allow: [
          F.ViewChannel,
          F.SendMessages,
          F.ReadMessageHistory,
          F.ManageChannels,
        ],
      },
    ],
  });

  const verifyChannel = await guild.channels.create({
    name: "✅・verify",
    type: ChannelType.GuildText,
    parent: verifyCategory.id,
    permissionOverwrites: [
      {
        id: guild.roles.everyone.id,
        allow: [
          F.ViewChannel,
          F.ReadMessageHistory,
        ],
        deny: [F.SendMessages],
      },
      {
        id: botMember.id,
        allow: [
          F.ViewChannel,
          F.SendMessages,
          F.ReadMessageHistory,
        ],
      },
      {
        id: roleMap.get("Member").id,
        allow: [
          F.ViewChannel,
          F.ReadMessageHistory,
        ],
        deny: [F.SendMessages],
      },
    ],
  });

  // Verification message and button.
  const verifyRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("mta_verify_member")
      .setLabel("Verify / Get Member")
      .setEmoji("✅")
      .setStyle(ButtonStyle.Success)
  );

  await verifyChannel.send({
    content:
      "Welcome to our MTA Roleplay community!\n\nClick the button below to verify and receive the Member role.",
    components: [verifyRow],
  });

  await statusMessage.edit("⏳ Creating server categories and channels...");

  // Create all other categories and channels.
  for (const categoryData of categories) {
    const overwrites = makeOverwrites(
      guild,
      botMember.id,
      categoryData.access,
      roleMap
    );

    const category = await guild.channels.create({
      name: categoryData.name,
      type: ChannelType.GuildCategory,
      permissionOverwrites: overwrites,
      reason: "MTA RP server setup",
    });

    for (const channelName of categoryData.channels) {
      const isVoice =
        channelName === "Meeting General" ||
        channelName.includes("Very Important") ||
        channelName.includes("Family") ||
        channelName === "DGST" ||
        channelName.includes("Voice") ||
        channelName.includes("Waiting Help") ||
        channelName.includes("Support Room") ||
        channelName.includes("AFK");

      const channelType = isVoice
        ? ChannelType.GuildVoice
        : ChannelType.GuildText;

      const channelOverwrites = [];

      // Read-only information channels.
      if (
        !isVoice &&
        readOnlyChannels.includes(channelName)
      ) {
        channelOverwrites.push({
          id: roleMap.get("Member").id,
          deny: [F.SendMessages],
          allow: [
            F.ViewChannel,
            F.ReadMessageHistory,
          ],
        });
      }

      // Keep logs restricted to administration roles.
      if (
        categoryData.name === "Administration" &&
        channelName.includes("logs")
      ) {
        for (const teamName of teamRoles) {
          channelOverwrites.push({
            id: roleMap.get(teamName).id,
            deny: [F.ViewChannel],
          });
        }
      }

      await guild.channels.create({
        name: channelName,
        type: channelType,
        parent: category.id,
        permissionOverwrites: channelOverwrites,
        reason: "MTA RP server setup",
      });
    }
  }

  return roleMap;
}

// =====================================
// 8. VERIFY BUTTON
// =====================================

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isButton()) return;

  if (interaction.customId === "mta_verify_member") {
    if (!interaction.guild) return;

    try {
      const member = await interaction.guild.members.fetch(
        interaction.user.id
      );

      const memberRole = interaction.guild.roles.cache.find(
        (role) => role.name === "Member"
      );

      if (!memberRole) {
        return interaction.reply({
          content: "Member role was not found. Contact staff.",
          ephemeral: true,
        });
      }

      if (member.roles.cache.has(memberRole.id)) {
        return interaction.reply({
          content: "You already have the Member role.",
          ephemeral: true,
        });
      }

      await member.roles.add(memberRole);

      return interaction.reply({
        content: "✅ Verification complete! You now have the Member role.",
        ephemeral: true,
      });
    } catch (error) {
      console.error("Verification error:", error);

      if (!interaction.replied && !interaction.deferred) {
        await interaction.reply({
          content: "Verification failed. Please contact staff.",
          ephemeral: true,
        });
      }
    }
  }

  // Rebuild confirmation buttons.
  if (interaction.customId === "mta_restore_confirm") {
    if (interaction.user.id !== OWNER_ID) {
      return interaction.reply({
        content: "Only the server owner configured in .env can confirm.",
        ephemeral: true,
      });
    }

    if (!interaction.guild) return;

    await interaction.deferUpdate();

    try {
      await rebuildServer(
        interaction.guild,
        interaction.message
      );

      await interaction.message.edit({
        content: "✅ Server rebuild completed!",
        components: [],
      });
    } catch (error) {
      console.error("REBUILD ERROR:", error);

      await interaction.message.edit({
        content:
          "❌ Rebuild error: " +
          String(error.message).slice(0, 1500),
        components: [],
      });
    }
  }

  if (interaction.customId === "mta_restore_cancel") {
    if (interaction.user.id !== OWNER_ID) {
      return interaction.reply({
        content: "Only the configured owner can cancel this.",
        ephemeral: true,
      });
    }

    await interaction.update({
      content: "❌ Rebuild cancelled. Nothing was changed.",
      components: [],
    });
  }
});

// =====================================
// 9. RESTORE COMMAND
// =====================================

client.on("messageCreate", async (message) => {
  if (message.author.bot || !message.guild) return;

  if (message.content.trim() !== `${PREFIX}restore`) return;

  if (message.author.id !== OWNER_ID) {
    return message.reply(
      "❌ You are not authorized to use this command."
    );
  }

  const botMember = await message.guild.members.fetchMe();

  if (
    !botMember.permissions.has(F.ManageChannels) ||
    !botMember.permissions.has(F.ManageRoles)
  ) {
    return message.reply(
      "❌ Bot needs Manage Channels and Manage Roles."
    );
  }

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("mta_restore_confirm")
      .setLabel("Confirm Rebuild")
      .setStyle(ButtonStyle.Danger),

    new ButtonBuilder()
      .setCustomId("mta_restore_cancel")
      .setLabel("Cancel")
      .setStyle(ButtonStyle.Secondary)
  );

  await message.reply({
    content:
      "⚠️ **MTA ROLEPLAY SERVER REBUILD**\n\n" +
      "This will delete manageable old channels and roles, " +
      "then create the new 40 roles, categories, channels and permissions.\n\n" +
      "Xenon bot roles and other bot-assigned roles will be protected.\n\n" +
      "**Make a Xenon backup before confirming.**",
    components: [row],
  });
});

// =====================================
// 10. BOT READY
// =====================================

client.once("clientReady", () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
  console.log("MTA RP setup bot is ready.");
});

client.login(process.env.TOKEN);























