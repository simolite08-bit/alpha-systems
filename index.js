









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
  AttachmentBuilder,
  OverwriteType,
} = require("discord.js");

const fs = require("fs");
const path = require("path");

const TOKEN = process.env.TOKEN;
const OWNER_ID = process.env.OWNER_ID;

const PREFIX = "!";
const BACKUP_DIR = path.join(__dirname, "backups");
const BACKUP_FILE = path.join(BACKUP_DIR, "backup.json");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

// =====================================
// GENERAL
// =====================================

function ownerOnly(message) {
  return message.author.id === OWNER_ID;
}

function logError(action, error) {
  console.error(`[${action}]`, {
    code: error.code,
    message: error.message,
  });
}

function hasChannel(guild, name, type, parentId = null) {
  return guild.channels.cache.find(channel =>
    channel.name === name &&
    channel.type === type &&
    channel.parentId === parentId
  );
}

// =====================================
// ORIGINAL 40 ROLES
// =====================================

const ROLE_DATA = [
  ["President", "#FF0000", P.Flags.Administrator],

  ["Founder", "#FFD700",
    P.Flags.ManageGuild |
    P.Flags.ManageChannels |
    P.Flags.ManageRoles |
    P.Flags.ViewAuditLog |
    P.Flags.ManageMessages |
    P.Flags.ModerateMembers |
    P.Flags.KickMembers |
    P.Flags.BanMembers
  ],

  ["Head Admin", "#E74C3C",
    P.Flags.ManageChannels |
    P.Flags.ViewAuditLog |
    P.Flags.ManageMessages |
    P.Flags.ModerateMembers |
    P.Flags.KickMembers |
    P.Flags.BanMembers
  ],

  ["Admin", "#E67E22",
    P.Flags.ManageMessages |
    P.Flags.ModerateMembers |
    P.Flags.KickMembers |
    P.Flags.ViewAuditLog
  ],

  ["Senior Admin", "#D35400",
    P.Flags.ManageMessages |
    P.Flags.ModerateMembers |
    P.Flags.KickMembers
  ],

  ["Junior Admin", "#F39C12",
    P.Flags.ManageMessages |
    P.Flags.ModerateMembers
  ],

  ["Trial Admin", "#F1C40F",
    P.Flags.ManageMessages |
    P.Flags.ModerateMembers
  ],

  ["Moderator", "#3498DB",
    P.Flags.ManageMessages |
    P.Flags.ModerateMembers
  ],

  ["Helper", "#2ECC71", 0],
  ["Staff", "#95A5A6", 0],

  ["T.Management", "#8E44AD", 0],
  ["T.Administration", "#9B59B6", 0],
  ["T.Moderation", "#2980B9", 0],
  ["T.Support", "#1ABC9C", 0],
  ["T.Ticket", "#16A085", 0],
  ["T.Recruitment", "#27AE60", 0],
  ["T.Events", "#F1C40F", 0],
  ["T.Media", "#E84393", 0],
  ["T.Development", "#34495E", 0],
  ["T.Security", "#C0392B", 0],
  ["T.Partnership", "#3498DB", 0],
  ["T.Design", "#E056FD", 0],
  ["T.Content", "#6C5CE7", 0],
  ["T.Community", "#00B894", 0],
  ["T.Logs", "#7F8C8D", 0],
  ["T.Giveaways", "#F39C12", 0],

  ["Content Creator", "#E84393", 0],
  ["Streamer", "#9146FF", 0],
  ["YouTuber", "#FF0000", 0],
  ["Partner", "#3498DB", 0],
  ["Server Booster", "#FF73FA", 0],
  ["VIP", "#F1C40F", 0],
  ["Premium", "#9B59B6", 0],
  ["Supporter", "#2ECC71", 0],
  ["Accept Staff", "#00CEC9", 0],
  ["Whitelisted", "#27AE60", 0],
  ["Verified", "#3498DB", 0],
  ["Member", "#BDC3C7", 0],
  ["Muted", "#555555", 0],
  ["Bots", "#7289DA", 0],
];

const ADMIN_ROLES = [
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

const TEAM_ROLES = ROLE_DATA
  .map(role => role[0])
  .filter(name => name.startsWith("T."));

const MANAGEMENT_ROLES = [
  ...ADMIN_ROLES,
  ...TEAM_ROLES,
];

const PRIVATE_ROLES = [
  "President",
  "Founder",
  "Head Admin",
  "Admin",
  "Senior Admin",
  "VIP",
  "Premium",
];

// =====================================
// ORIGINAL CHANNEL STRUCTURE
// =====================================

const SETUP_CATEGORIES = [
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
// CHANNEL TYPES
// =====================================

const VOICE_CHANNELS = [
  "Meeting General",
  "✨・Very Important People",
  "🏡・Family 1",
  "🏡・Family 2",
  "🏡・Family 3",
  "DGST",
  "⚠️・Join To Make Your Voice",
  "🔊・Voice 1",
  "🔊・Voice 2",
  "🔊・Voice 3",
  "🔊・Voice 4",
  "📞・Waiting Help",
  "💡・Support Room 1",
  "💡・Support Room 2",
  "😴・AFK",
];

const READ_ONLY_CHANNELS = [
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
// CREATE ROLES
// =====================================

async function createSetupRoles(guild) {
  await guild.roles.fetch();

  const roleMap = new Map();

  for (const [name, color, permissions] of ROLE_DATA) {
    try {
      let role = guild.roles.cache.find(
        r => r.name === name && !r.managed
      );

      if (!role) {
        role = await guild.roles.create({
          name,
          color,
          permissions: BigInt(permissions),
          reason: "Original server setup",
        });
      }

      roleMap.set(name, role);

      await wait(250);
    } catch (error) {
      logError(`SETUP ROLE ${name}`, error);
    }
  }

  return roleMap;
}

// =====================================
// CATEGORY PERMISSIONS
// =====================================

function getCategoryOverwrites(guild, botId, roleMap, access) {
  const overwrites = [
    {
      id: guild.id,
      deny: [P.Flags.ViewChannel],
    },
    {
      id: botId,
      allow: [
        P.Flags.ViewChannel,
        P.Flags.ReadMessageHistory,
        P.Flags.SendMessages,
        P.Flags.ManageChannels,
        P.Flags.Connect,
        P.Flags.Speak,
      ],
    },
  ];

  let allowed = [];

  if (access === "member") {
    allowed = ["Member"];
  }

  if (access === "staff") {
    allowed = MANAGEMENT_ROLES;
  }

  if (access === "private") {
    allowed = PRIVATE_ROLES;
  }

  for (const name of allowed) {
    const role = roleMap.get(name);
    if (!role) continue;

    overwrites.push({
      id: role.id,
      allow: [
        P.Flags.ViewChannel,
        P.Flags.ReadMessageHistory,
        P.Flags.SendMessages,
        P.Flags.Connect,
        P.Flags.Speak,
        P.Flags.UseApplicationCommands,
      ],
    });
  }

  return overwrites;
}

// =====================================
// VERIFICATION SYSTEM
// =====================================

async function createVerification(guild, roleMap, botId) {
  let category = guild.channels.cache.find(
    c =>
      c.type === ChannelType.GuildCategory &&
      c.name === "START HERE"
  );

  const categoryOverwrites = [
    {
      id: guild.id,
      deny: [P.Flags.ViewChannel],
    },
    {
      id: botId,
      allow: [
        P.Flags.ViewChannel,
        P.Flags.SendMessages,
        P.Flags.ReadMessageHistory,
      ],
    },
  ];

  if (!category) {
    category = await guild.channels.create({
      name: "START HERE",
      type: ChannelType.GuildCategory,
      permissionOverwrites: categoryOverwrites,
      reason: "Verification setup",
    });
  }

  const memberRole = roleMap.get("Member");

  let channel = guild.channels.cache.find(
    c =>
      c.name === "✅・verify" &&
      c.type === ChannelType.GuildText
  );

  const overwrites = [
    {
      id: guild.id,
      allow: [P.Flags.ViewChannel],
      deny: [P.Flags.SendMessages],
    },
    {
      id: botId,
      allow: [
        P.Flags.ViewChannel,
        P.Flags.SendMessages,
        P.Flags.ReadMessageHistory,
      ],
    },
  ];

  if (!channel) {
    channel = await guild.channels.create({
      name: "✅・verify",
      type: ChannelType.GuildText,
      parent: category.id,
      permissionOverwrites: overwrites,
      reason: "Verification setup",
    });
  } else {
    await channel.permissionOverwrites.set(overwrites);
  }

  if (memberRole) {
    await channel.permissionOverwrites.edit(memberRole.id, {
      ViewChannel: true,
      SendMessages: false,
    });
  }

  const recentMessages = await channel.messages.fetch({
    limit: 20,
  });

  const alreadyPosted = recentMessages.some(message =>
    message.author.id === botId &&
    message.components.some(row =>
      row.components.some(button =>
        button.customId === "mta_verify_member"
      )
    )
  );

  if (!alreadyPosted) {
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("mta_verify_member")
        .setLabel("Verify")
        .setStyle(ButtonStyle.Success)
    );

    await channel.send({
      content: "**Welcome! Click the button below to verify and access the server.**",
      components: [row],
    });
  }
}

// =====================================
// SETUP ALL SERVER
// =====================================

async function setupServer(guild, status) {
  const me = await guild.members.fetchMe();

  if (!me.permissions.has(P.Flags.Administrator)) {
    throw new Error("Bot needs Administrator permission.");
  }

  await guild.roles.fetch();
  await guild.channels.fetch();

  await status.edit("⏳ Creating original roles...");

  const roleMap = await createSetupRoles(guild);

  if (!roleMap.has("Member")) {
    throw new Error("Could not create or find Member role.");
  }

  await status.edit("⏳ Creating verification system...");

  await createVerification(guild, roleMap, me.id);

  await status.edit("⏳ Creating original categories and channels...");

  let created = 0;
  let existing = 0;

  for (const categoryData of SETUP_CATEGORIES) {
    try {
      let category = guild.channels.cache.find(
        c =>
          c.type === ChannelType.GuildCategory &&
          c.name === categoryData.name
      );

      const categoryOverwrites = getCategoryOverwrites(
        guild,
        me.id,
        roleMap,
        categoryData.access
      );

      if (!category) {
        category = await guild.channels.create({
          name: categoryData.name,
          type: ChannelType.GuildCategory,
          permissionOverwrites: categoryOverwrites,
          reason: "Original server setup",
        });
        created++;
      } else {
        await category.permissionOverwrites.set(categoryOverwrites);
        existing++;
      }

      for (const channelName of categoryData.channels) {
        try {
          const isVoice = VOICE_CHANNELS.includes(channelName);

          const type = isVoice
            ? ChannelType.GuildVoice
            : ChannelType.GuildText;

          let channel = hasChannel(
            guild,
            channelName,
            type,
            category.id
          );

          const childOverwrites = [];

          if (READ_ONLY_CHANNELS.includes(channelName)) {
            const memberRole = roleMap.get("Member");

            childOverwrites.push({
              id: memberRole.id,
              deny: [P.Flags.SendMessages],
            });
          }

          if (
            categoryData.name === "Administration" &&
            channelName.includes("logs")
          ) {
            for (const teamName of TEAM_ROLES) {
              const teamRole = roleMap.get(teamName);

              if (teamRole) {
                childOverwrites.push({
                  id: teamRole.id,
                  deny: [P.Flags.ViewChannel],
                });
              }
            }
          }

          if (!channel) {
            channel = await guild.channels.create({
              name: channelName,
              type,
              parent: category.id,
              permissionOverwrites: childOverwrites,
              reason: "Original server setup",
            });

            created++;
          } else {
            for (const overwrite of childOverwrites) {
              await channel.permissionOverwrites.edit(
                overwrite.id,
                {
                  allow: overwrite.allow ?? [],
                  deny: overwrite.deny ?? [],
                }
              );
            }

            existing++;
          }

          await wait(250);
        } catch (error) {
          logError(`SETUP CHANNEL ${channelName}`, error);
        }
      }

      await wait(250);
    } catch (error) {
      logError(`SETUP CATEGORY ${categoryData.name}`, error);
    }
  }

  await status.edit(
    `✅ Setup finished!\nNew items: ${created}\nAlready existing: ${existing}\nRoles configured: ${roleMap.size}`
  );
}

// =====================================
// BACKUP
// =====================================

async function createBackup(guild) {
  await guild.roles.fetch();
  await guild.channels.fetch();

  const roles = guild.roles.cache
    .filter(role =>
      role.id !== guild.id &&
      !role.managed
    )
    .sort((a, b) => a.position - b.position)
    .map(role => ({
      id: role.id,
      name: role.name,
      color: role.hexColor,
      hoist: role.hoist,
      mentionable: role.mentionable,
      permissions: role.permissions.bitfield.toString(),
      position: role.position,
    }));

  const channels = guild.channels.cache.map(channel => ({
    id: channel.id,
    name: channel.name,
    type: channel.type,
    parentId: channel.parentId,
    position: channel.position,
    topic: channel.topic ?? null,
    nsfw: channel.nsfw ?? false,
    rateLimitPerUser: channel.rateLimitPerUser ?? 0,
    bitrate: channel.bitrate ?? null,
    userLimit: channel.userLimit ?? null,

    permissionOverwrites: channel.permissionOverwrites.cache.map(ow => ({
      id: ow.id,
      type: ow.type,
      allow: ow.allow.bitfield.toString(),
      deny: ow.deny.bitfield.toString(),
    })),
  }));

  return {
    version: 1,
    guild: {
      id: guild.id,
      name: guild.name,
    },
    date: new Date().toISOString(),
    roles,
    channels,
  };
}

async function saveBackup(guild) {
  const backup = await createBackup(guild);

  fs.mkdirSync(BACKUP_DIR, {
    recursive: true,
  });

  fs.writeFileSync(
    BACKUP_FILE,
    JSON.stringify(backup, null, 2),
    "utf8"
  );

  return backup;
}

// =====================================
// RESTORE OVERWRITES
// =====================================

function buildOverwrites(data, guild, roleMap, botId) {
  const result = [];

  for (const ow of data.permissionOverwrites || []) {
    let id;

    if (ow.id === guild.id) {
      id = guild.id;
    } else if (roleMap.has(ow.id)) {
      id = roleMap.get(ow.id).id;
    } else {
      // Member-specific overwrites cannot be transferred
      // to another server using the original member ID.
      continue;
    }

    result.push({
      id,
      type: ow.type,
      allow: BigInt(ow.allow),
      deny: BigInt(ow.deny),
    });
  }

  if (!result.some(x => x.id === botId)) {
    result.push({
      id: botId,
      type: OverwriteType.Member,
      allow: [
        P.Flags.ViewChannel,
        P.Flags.ReadMessageHistory,
        P.Flags.SendMessages,
        P.Flags.ManageChannels,
        P.Flags.Connect,
        P.Flags.Speak,
      ],
      deny: [],
    });
  }

  return result;
}

// =====================================
// RESTORE BACKUP
// =====================================

async function restoreBackup(guild, backup, status) {
  if (
    !backup ||
    backup.version !== 1 ||
    !Array.isArray(backup.roles) ||
    !Array.isArray(backup.channels)
  ) {
    throw new Error("Backup JSON is invalid.");
  }

  const me = await guild.members.fetchMe();

  if (!me.permissions.has(P.Flags.Administrator)) {
    throw new Error("Bot needs Administrator permission.");
  }

  await guild.roles.fetch();
  await guild.channels.fetch();

  const roleMap = new Map();

  // CREATE / UPDATE ROLES

  await status.edit("⏳ Restoring roles...");

  for (const data of backup.roles) {
    try {
      let role = guild.roles.cache.find(
        r => r.name === data.name && !r.managed
      );

      const options = {
        color: data.color,
        hoist: data.hoist,
        mentionable: data.mentionable,
        permissions: BigInt(data.permissions),
        reason: "Server backup restore",
      };

      if (!role) {
        role = await guild.roles.create({
          name: data.name,
          ...options,
        });
      } else if (role.editable) {
        await role.edit(options);
      }

      roleMap.set(data.id, role);

      await wait(300);
    } catch (error) {
      logError(`RESTORE ROLE ${data.name}`, error);
    }
  }

  // RESTORE CATEGORIES

  await status.edit("⏳ Restoring categories...");

  const channelMap = new Map();

  const categories = backup.channels
    .filter(c => c.type === ChannelType.GuildCategory)
    .sort((a, b) => a.position - b.position);

  for (const data of categories) {
    try {
      let channel = guild.channels.cache.find(
        c =>
          c.type === ChannelType.GuildCategory &&
          c.name === data.name
      );

      const overwrites = buildOverwrites(
        data,
        guild,
        roleMap,
        me.id
      );

      if (!channel) {
        channel = await guild.channels.create({
          name: data.name,
          type: ChannelType.GuildCategory,
          permissionOverwrites: overwrites,
          reason: "Server backup restore",
        });
      } else {
        await channel.permissionOverwrites.set(overwrites);
      }

      channelMap.set(data.id, channel);

      await wait(300);
    } catch (error) {
      logError(`RESTORE CATEGORY ${data.name}`, error);
    }
  }

  // RESTORE TEXT AND VOICE CHANNELS

  await status.edit("⏳ Restoring text and voice channels...");

  const children = backup.channels
    .filter(c => c.type !== ChannelType.GuildCategory)
    .sort((a, b) => a.position - b.position);

  let completed = 0;

  for (const data of children) {
    try {
      if (
        data.type !== ChannelType.GuildText &&
        data.type !== ChannelType.GuildVoice
      ) {
        continue;
      }

      const parent = channelMap.get(data.parentId);

      const overwrites = buildOverwrites(
        data,
        guild,
        roleMap,
        me.id
      );

      let channel = guild.channels.cache.find(
        c =>
          c.name === data.name &&
          c.type === data.type &&
          c.parentId === (parent?.id ?? null)
      );

      const options = {
        name: data.name,
        type: data.type,
        parent: parent?.id ?? null,
        permissionOverwrites: overwrites,
        reason: "Server backup restore",
      };

      if (data.type === ChannelType.GuildText) {
        options.topic = data.topic ?? undefined;
        options.nsfw = Boolean(data.nsfw);
        options.rateLimitPerUser = data.rateLimitPerUser ?? 0;
      }

      if (data.type === ChannelType.GuildVoice) {
        if (data.bitrate) {
          options.bitrate = data.bitrate;
        }

        if (data.userLimit !== null) {
          options.userLimit = data.userLimit;
        }
      }

      if (!channel) {
        channel = await guild.channels.create(options);
      } else {
        await channel.edit(options);
        await channel.permissionOverwrites.set(overwrites);
      }

      channelMap.set(data.id, channel);

      completed++;

      if (completed % 5 === 0) {
        await status.edit(
          `⏳ Restoring channels: ${completed}/${children.length}`
        );
      }

      await wait(300);
    } catch (error) {
      logError(`RESTORE CHANNEL ${data.name}`, error);
    }
  }

  await status.edit(
    `✅ Restore finished!\nRoles processed: ${roleMap.size}\nChannels processed: ${completed}\nExisting server content was not mass-deleted.`
  );
}

// =====================================
// COMMANDS
// =====================================

client.on(Events.MessageCreate, async message => {
  if (message.author.bot || !message.guild) return;

  const command = message.content.trim().split(/\s+/)[0].toLowerCase();

  if (
    command !== `${PREFIX}setup` &&
    command !== `${PREFIX}backup` &&
    command !== `${PREFIX}restore`
  ) {
    return;
  }

  if (!ownerOnly(message)) {
    return message.reply(
      "❌ Only the configured owner can use this command."
    );
  }

  // SETUP

  if (command === `${PREFIX}setup`) {
    try {
      const status = await message.reply(
        "⏳ Starting original server setup..."
      );

      await setupServer(message.guild, status);
    } catch (error) {
      logError("SETUP", error);

      await message.reply(
        `❌ Setup error: ${error.message}`
      );
    }

    return;
  }

  // BACKUP

  if (command === `${PREFIX}backup`) {
    try {
      const status = await message.reply(
        "⏳ Creating server backup..."
      );

      const backup = await saveBackup(message.guild);

      const attachment = new AttachmentBuilder(
        Buffer.from(
          JSON.stringify(backup, null, 2),
          "utf8"
        ),
        {
          name: "server-backup.json",
        }
      );

      await message.channel.send({
        content:
          `✅ Backup created successfully!\n` +
          `Roles: ${backup.roles.length}\n` +
          `Channels: ${backup.channels.length}`,
        files: [attachment],
      });

      await status.delete().catch(() => {});
    } catch (error) {
      logError("BACKUP", error);

      await message.reply(
        `❌ Backup error: ${error.message}`
      );
    }

    return;
  }

  // RESTORE

  if (command === `${PREFIX}restore`) {
    const attachment = message.attachments.find(
      a => a.name?.toLowerCase().endsWith(".json")
    );

    if (!attachment) {
      return message.reply(
        "❌ Attach your server-backup.json file with !restore"
      );
    }

    try {
      const status = await message.reply(
        "⏳ Downloading backup..."
      );

      const response = await fetch(attachment.url);

      if (!response.ok) {
        throw new Error("Could not download backup file.");
      }

      const backup = await response.json();

      await restoreBackup(
        message.guild,
        backup,
        status
      );
    } catch (error) {
      logError("RESTORE", error);

      await message.reply(
        `❌ Restore error: ${error.message}`
      );
    }
  }
});

// =====================================
// VERIFICATION BUTTON
// =====================================

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isButton()) return;

  if (interaction.customId !== "mta_verify_member") {
    return;
  }

  const memberRole = interaction.guild.roles.cache.find(
    role => role.name === "Member"
  );

  if (!memberRole) {
    return interaction.reply({
      content: "❌ Member role not found.",
      ephemeral: true,
    });
  }

  try {
    await interaction.member.roles.add(
      memberRole,
      "Member verification"
    );

    await interaction.reply({
      content: "✅ You are now verified!",
      ephemeral: true,
    });
  } catch (error) {
    logError("VERIFY", error);

    if (!interaction.replied) {
      await interaction.reply({
        content: "❌ Verification failed. Contact staff.",
        ephemeral: true,
      });
    }
  }
});

// =====================================
// READY
// =====================================

client.once(Events.ClientReady, () => {
  console.log(`✅ Logged in as ${client.user.tag}`);

  console.log("Available commands:");
  console.log("!setup");
  console.log("!backup");
  console.log("!restore");
});

// =====================================
// START BOT
// =====================================

if (!TOKEN || !OWNER_ID) {
  console.error("❌ TOKEN or OWNER_ID missing in .env");
  process.exit(1);
}

client.login(TOKEN);



























