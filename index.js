






require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  ChannelType,
  PermissionsBitField: P,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  Events,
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

  if (["Junior Admin", "Trial Admin", "Moderator"].includes(name)) {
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
  .map((role) => role[0])
  .filter((name) => name.startsWith("T."));

const managementRoles = [
  ...adminRoles,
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
// 4. CHANNEL STRUCTURE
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
// 5. READ ONLY CHANNELS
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
// 6. VOICE CHANNEL CHECK
// =====================================

function isVoiceChannel(name) {
  return (
    name === "Meeting General" ||
    name.includes("Very Important") ||
    name.includes("Family") ||
    name === "DGST" ||
    name.includes("Voice") ||
    name.includes("Waiting Help") ||
    name.includes("Support Room") ||
    name.includes("AFK")
  );
}

// =====================================
// 7. PERMISSIONS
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
        F.Connect,
        F.Speak,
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
// 8. REBUILD SERVER
// =====================================

async function rebuildServer(guild, statusMessage, preserveChannelId) {
  const botMember = await guild.members.fetchMe();

  if (!botMember.permissions.has(F.ManageChannels)) {
    throw new Error("Bot needs Manage Channels permission.");
  }

  if (!botMember.permissions.has(F.ManageRoles)) {
    throw new Error("Bot needs Manage Roles permission.");
  }

  // Check role hierarchy BEFORE deleting anything.
  if (botMember.roles.highest.position <= roles.length) {
    throw new Error(
      "Move the bot's highest role above position 40, then try again."
    );
  }

  await statusMessage.edit("⏳ Preparing server...");

  // Protect roles assigned to bot accounts.
  await guild.members.fetch();

  const protectedRoleIds = new Set();

  for (const member of guild.members.cache.values()) {
    if (member.user.bot) {
      for (const role of member.roles.cache.values()) {
        protectedRoleIds.add(role.id);
      }
    }
  }

  // =====================================
  // DELETE OLD CHANNELS
  // =====================================

  await statusMessage.edit("⏳ Deleting old channels...");

  const oldChannels = [...guild.channels.cache.values()];

  for (const channel of oldChannels) {
    // IMPORTANT: Never delete the confirmation channel.
    if (channel.id === preserveChannelId) continue;

    try {
      await channel.delete("MTA RP server rebuild");
    } catch (error) {
      console.log(
        "Channel skipped:",
        channel.name,
        error.message
      );
    }
  }

  // =====================================
  // DELETE OLD ROLES
  // =====================================

  await statusMessage.edit("⏳ Removing old roles...");

  const oldRoles = await guild.roles.fetch();

  for (const role of oldRoles.values()) {
    if (role.id === guild.id) continue;
    if (role.managed) continue;
    if (protectedRoleIds.has(role.id)) continue;

    const currentBot = await guild.members.fetchMe();

    if (role.position >= currentBot.roles.highest.position) {
      continue;
    }

    try {
      await role.delete("MTA RP server rebuild");
    } catch (error) {
      console.log(
        "Role skipped:",
        role.name,
        error.message
      );
    }
  }

  // =====================================
  // CREATE 40 ROLES
  // =====================================

  await statusMessage.edit("⏳ Creating 40 roles...");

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

  // President highest, Bots lowest.
  const positions = roles.map(([name], index) => ({
    role: roleMap.get(name).id,
    position: roles.length - index,
  }));

  await guild.roles.setPositions(positions);

  // Refresh bot member after role changes.
  const refreshedBot = await guild.members.fetchMe();

  // =====================================
  // CREATE VERIFICATION
  // =====================================

  await statusMessage.edit("⏳ Creating verification system...");

  const verifyCategory = await guild.channels.create({
    name: "START HERE",
    type: ChannelType.GuildCategory,
    permissionOverwrites: [
      {
        id: guild.roles.everyone.id,
        deny: [F.ViewChannel],
      },
      {
        id: refreshedBot.id,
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
        id: refreshedBot.id,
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

  const verifyRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("mta_verify_member")
      .setLabel("Verify / Get Member")
      .setEmoji("✅")
      .setStyle(ButtonStyle.Success)
  );

  await verifyChannel.send({
    content:
      "Welcome to our MTA Roleplay community!\n\n" +
      "Click the button below to verify and receive the Member role.",
    components: [verifyRow],
  });

  // =====================================
  // CREATE CATEGORIES AND CHANNELS
  // =====================================

  await statusMessage.edit("⏳ Creating categories and channels...");

  for (const categoryData of categories) {
    const category = await guild.channels.create({
      name: categoryData.name,
      type: ChannelType.GuildCategory,
      permissionOverwrites: makeOverwrites(
        guild,
        refreshedBot.id,
        categoryData.access,
        roleMap
      ),
      reason: "MTA RP server setup",
    });

    for (const channelName of categoryData.channels) {
      const voice = isVoiceChannel(channelName);

      const channelOverwrites = [];

      // Read-only text channels.
      if (
        !voice &&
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

      // Logs are only visible to administration roles.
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
        type: voice
          ? ChannelType.GuildVoice
          : ChannelType.GuildText,
        parent: category.id,
        permissionOverwrites: channelOverwrites,
        reason: "MTA RP server setup",
      });
    }
  }

  return roleMap;
}

// =====================================
// 9. BUTTON INTERACTIONS
// =====================================

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isButton()) return;

  // VERIFY BUTTON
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

    return;
  }

  // CONFIRM REBUILD
  if (interaction.customId === "mta_restore_confirm") {
    if (interaction.user.id !== OWNER_ID) {
      return interaction.reply({
        content: "Only the configured owner can confirm.",
        ephemeral: true,
      });
    }

    if (!interaction.guild) return;

    await interaction.deferUpdate();

    try {
      await rebuildServer(
        interaction.guild,
        interaction.message,
        interaction.channelId
      );

      await interaction.message.edit({
        content: "✅ Server rebuild completed!",
        components: [],
      });
    } catch (error) {
      console.error("REBUILD ERROR:", error);

      try {
        await interaction.message.edit({
          content:
            "❌ Rebuild error:\n" +
            String(error.message).slice(0, 1500),
          components: [],
        });
      } catch (editError) {
        console.error("Could not update status message:", editError);
      }
    }

    return;
  }

  // CANCEL
  if (interaction.customId === "mta_restore_cancel") {
    if (interaction.user.id !== OWNER_ID) {
      return interaction.reply({
        content: "Only the configured owner can cancel.",
        ephemeral: true,
      });
    }

    return interaction.update({
      content: "❌ Rebuild cancelled. Nothing was changed.",
      components: [],
    });
  }
});

// =====================================
// 10. RESTORE COMMAND
// =====================================

client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot || !message.guild) return;

  if (message.content.trim() !== `${PREFIX}restore`) return;

  if (message.author.id !== OWNER_ID) {
    return message.reply(
      "❌ You are not authorized to use this command."
    );
  }

  try {
    const botMember = await message.guild.members.fetchMe();

    if (
      !botMember.permissions.has(F.ManageChannels) ||
      !botMember.permissions.has(F.ManageRoles)
    ) {
      return message.reply(
        "❌ Bot needs Manage Channels and Manage Roles."
      );
    }

    if (botMember.roles.highest.position <= roles.length) {
      return message.reply(
        "❌ Move the bot's highest role above position 40 before rebuilding."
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
        "The channel containing this confirmation message will be preserved.\n\n" +
        "**This action cannot be automatically undone.**",
      components: [row],
    });
  } catch (error) {
    console.error("Command error:", error);

    await message.reply(
      "❌ Error: " + String(error.message).slice(0, 1000)
    );
  }
});

// =====================================
// 11. BOT READY
// =====================================

client.once(Events.ClientReady, () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
  console.log("MTA RP setup bot is ready.");
});

// =====================================
// 12. START BOT
// =====================================

if (!process.env.TOKEN || !OWNER_ID) {
  console.error("❌ Add TOKEN and OWNER_ID to your .env file.");
  process.exit(1);
}

client.login(process.env.TOKEN).catch((error) => {
  console.error("Login error:", error);
});
























