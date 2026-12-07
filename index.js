



require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  PermissionFlagsBits,
  ChannelType,
  EmbedBuilder
} = require("discord.js");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const COLORS = {
  blue: 0x126BDE,
  black: 0x071426
};

// ===============================
// SERVER ROLES
// ===============================

const roles = [
  { name: "👑・OWNER", color: 0xF1C40F },
  { name: "💎・CO-OWNER", color: 0xE5B84B },
  { name: "⚜️・FOUNDER", color: 0xE74C3C },
  { name: "🏆・DIRECTOR", color: 0x9B59B6 },
  { name: "💠・MANAGEMENT", color: 0x5865F2 },
  { name: "💻・DEVELOPER", color: 0x3498DB },
  { name: "🛡️・HEAD-ADMIN", color: 0xC0392B },
  { name: "🔨・ADMIN", color: 0xE74C3C },
  { name: "🔰・MODERATOR", color: 0x2ECC71 },
  { name: "🎫・SUPPORT", color: 0x1ABC9C },
  { name: "🧪・TESTER", color: 0x95A5A6 },
  { name: "🚔・POLICE", color: 0x2874A6 },
  { name: "🚑・EMS", color: 0xE74C3C },
  { name: "🔧・MECHANIC", color: 0xE67E22 },
  { name: "🏛️・GOVERNMENT", color: 0x8E44AD },
  { name: "🏢・FACTION-LEADER", color: 0x16A085 },
  { name: "💎・VIP", color: 0xF1C40F },
  { name: "⭐・BOOSTER", color: 0xEB459E },
  { name: "✅・WHITELISTED", color: 0x3498DB },
  { name: "👤・MEMBER", color: 0xBDC3C7 }
];

// ===============================
// CHANNEL STRUCTURE
// ===============================

const categories = [
  {
    name: "📌・WELCOME CENTER",
    channels: [
      ["👋・welcome", "text"],
      ["📜・rules", "text"],
      ["📢・announcements", "text"],
      ["📋・server-information", "text"],
      ["🎮・how-to-connect", "text"],
      ["🔗・server-links", "text"],
      ["📡・server-status", "text"]
    ]
  },
  {
    name: "💬・COMMUNITY",
    channels: [
      ["💬・general-chat", "text"],
      ["📸・screenshots", "text"],
      ["🎬・media", "text"],
      ["😂・memes", "text"],
      ["💡・suggestions", "text"],
      ["🗳️・polls", "text"],
      ["🤝・partnerships", "text"]
    ]
  },
  {
    name: "🎮・ROLEPLAY",
    channels: [
      ["📰・city-news", "text"],
      ["📅・events", "text"],
      ["🏛️・government", "text"],
      ["🚔・police-news", "text"],
      ["🚑・ems-news", "text"],
      ["💼・job-center", "text"],
      ["🏢・businesses", "text"]
    ]
  },
  {
    name: "🚔・FACTIONS",
    private: true,
    channels: [
      ["🚔・police-department", "text"],
      ["🚑・medical-services", "text"],
      ["🔧・mechanic-services", "text"],
      ["🏛️・government-office", "text"],
      ["🏢・faction-applications", "text"]
    ]
  },
  {
    name: "🎫・SUPPORT CENTER",
    channels: [
      ["🎫・create-ticket", "text"],
      ["❓・help-center", "text"],
      ["📝・player-reports", "text"],
      ["⚖️・appeals", "text"],
      ["📩・applications", "text"]
    ]
  },
  {
    name: "🛡️・STAFF AREA",
    private: true,
    channels: [
      ["💬・staff-chat", "text"],
      ["📢・staff-announcements", "text"],
      ["📋・staff-meetings", "text"],
      ["📝・staff-applications", "text"],
      ["⚠️・staff-reports", "text"],
      ["📊・staff-activity", "text"]
    ]
  },
  {
    name: "👑・MANAGEMENT",
    private: true,
    channels: [
      ["👑・management-chat", "text"],
      ["📁・project-planning", "text"],
      ["🛠️・development", "text"],
      ["📋・management-logs", "text"],
      ["🔐・server-config", "text"]
    ]
  },
  {
    name: "📂・SERVER LOGS",
    private: true,
    channels: [
      ["📥・join-leave-logs", "text"],
      ["🛡️・moderation-logs", "text"],
      ["🎫・ticket-logs", "text"],
      ["🔨・punishment-logs", "text"],
      ["🤖・bot-logs", "text"]
    ]
  },
  {
    name: "🔊・VOICE LOUNGE",
    channels: [
      ["🔊・General", "voice"],
      ["🎮・In-Game", "voice"],
      ["🎵・Music", "voice"],
      ["🛡️・Staff Room", "voice"],
      ["🔒・Management Room", "voice"],
      ["⏳・Waiting Room", "voice"]
    ]
  }
];

// ===============================
// ROLE PERMISSIONS
// ===============================

function getRolePermissions(name) {
  if (name.includes("OWNER")) {
    return [PermissionFlagsBits.Administrator];
  }

  if (name.includes("CO-OWNER")) {
    return [
      PermissionFlagsBits.ManageGuild,
      PermissionFlagsBits.ManageChannels,
      PermissionFlagsBits.ManageRoles,
      PermissionFlagsBits.ManageMessages,
      PermissionFlagsBits.KickMembers,
      PermissionFlagsBits.BanMembers,
      PermissionFlagsBits.ModerateMembers
    ];
  }

  if (name.includes("MANAGEMENT") ||
      name.includes("DIRECTOR")) {
    return [
      PermissionFlagsBits.ManageChannels,
      PermissionFlagsBits.ManageMessages,
      PermissionFlagsBits.ModerateMembers,
      PermissionFlagsBits.KickMembers
    ];
  }

  if (name.includes("HEAD-ADMIN")) {
    return [
      PermissionFlagsBits.ManageMessages,
      PermissionFlagsBits.ModerateMembers,
      PermissionFlagsBits.KickMembers
    ];
  }

  if (name.includes("ADMIN")) {
    return [
      PermissionFlagsBits.ManageMessages,
      PermissionFlagsBits.ModerateMembers
    ];
  }

  if (name.includes("MODERATOR")) {
    return [
      PermissionFlagsBits.ManageMessages,
      PermissionFlagsBits.ModerateMembers
    ];
  }

  return [];
}

// ===============================
// COMMANDS
// ===============================

const commands = [
  new SlashCommandBuilder()
    .setName("setup")
    .setDescription("Build the complete MTA Discord server")
    .addSubcommand(sub =>
      sub.setName("preview")
        .setDescription("Preview the server structure")
    )
    .addSubcommand(sub =>
      sub.setName("create")
        .setDescription("Create all roles and channels")
    )
    .setDefaultMemberPermissions(
      PermissionFlagsBits.Administrator
    )
];

// ===============================
// REGISTER COMMANDS
// ===============================

async function registerCommands() {
  const rest = new REST({ version: "10" })
    .setToken(process.env.TOKEN);

  await rest.put(
    Routes.applicationGuildCommands(
      process.env.CLIENT_ID,
      process.env.GUILD_ID
    ),
    { body: commands.map(command => command.toJSON()) }
  );

  console.log("Slash commands registered.");
}

// ===============================
// BOT READY
// ===============================

client.once("ready", () => {
  console.log(`Logged in as ${client.user.tag}`);
});

// ===============================
// SETUP COMMAND HANDLER
// ===============================

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== "setup") return;

  if (!interaction.memberPermissions.has(
    PermissionFlagsBits.Administrator
  )) {
    return interaction.reply({
      content: "You need Administrator permission.",
      ephemeral: true
    });
  }

  const subcommand = interaction.options.getSubcommand();

  if (subcommand === "preview") {
    const embed = new EmbedBuilder()
      .setColor(COLORS.blue)
      .setTitle("MTA SERVER BUILDER")
      .setDescription(
        `**Roles:** ${roles.length}\n` +
        `**Categories:** ${categories.length}\n` +
        `**Channels:** ${categories.reduce(
          (total, category) => total + category.channels.length, 0
        )}\n\n` +
        "Use `/setup create` to build the structure."
      )
      .setFooter({ text: "Blue & Black Server Builder" });

    return interaction.reply({
      embeds: [embed],
      ephemeral: true
    });
  }

  if (subcommand === "create") {
    await interaction.deferReply({ ephemeral: true });

    const guild = interaction.guild;

    try {
      // CREATE ROLES
      for (const roleData of [...roles].reverse()) {
        const existing = guild.roles.cache.find(
          role => role.name === roleData.name
        );

        if (existing) continue;

        await guild.roles.create({
          name: roleData.name,
          color: roleData.color,
          permissions: getRolePermissions(roleData.name),
          reason: "MTA Server Builder Setup"
        });
      }

      // CREATE CATEGORIES AND CHANNELS
      for (const categoryData of categories) {
        let overwrites = [];

        if (categoryData.private) {
          const staffNames = [
            "👑・OWNER",
            "💎・CO-OWNER",
            "⚜️・FOUNDER",
            "🏆・DIRECTOR",
            "💠・MANAGEMENT",
            "🛡️・HEAD-ADMIN",
            "🔨・ADMIN",
            "🔰・MODERATOR",
            "🎫・SUPPORT"
          ];

          const allowedRoles = guild.roles.cache.filter(
            role => staffNames.includes(role.name)
          );

          overwrites = [
            {
              id: guild.roles.everyone.id,
              deny: [PermissionFlagsBits.ViewChannel]
            },
            ...allowedRoles.map(role => ({
              id: role.id,
              allow: [PermissionFlagsBits.ViewChannel]
            }))
          ];
        }

        const category = await guild.channels.create({
          name: categoryData.name,
          type: ChannelType.GuildCategory,
          permissionOverwrites: overwrites,
          reason: "MTA Server Builder Setup"
        });

        for (const [channelName, channelType] of categoryData.channels) {
          await guild.channels.create({
            name: channelName,
            type: channelType === "voice"
              ? ChannelType.GuildVoice
              : ChannelType.GuildText,
            parent: category.id,
            reason: "MTA Server Builder Setup"
          });
        }
      }

      const done = new EmbedBuilder()
        .setColor(0x2ECC71)
        .setTitle("SERVER SETUP COMPLETED")
        .setDescription(
          "Your MTA Discord structure has been created successfully."
        )
        .addFields(
          { name: "Roles", value: String(roles.length), inline: true },
          { name: "Categories", value: String(categories.length), inline: true },
          {
            name: "Channels",
            value: String(categories.reduce(
              (total, item) => total + item.channels.length, 0
            )),
            inline: true
          }
        );

      await interaction.editReply({ embeds: [done] });

    } catch (error) {
      console.error(error);

      await interaction.editReply({
        content:
          "Setup stopped because of an error. Check the console and bot permissions."
      });
    }
  }
});

// ===============================
// START BOT
// ===============================

async function start() {
  if (!process.env.TOKEN ||
      !process.env.CLIENT_ID ||
      !process.env.GUILD_ID) {
    throw new Error("Missing TOKEN, CLIENT_ID or GUILD_ID in .env");
  }

  await registerCommands();
  await client.login(process.env.TOKEN);
}

start().catch(console.error);




















