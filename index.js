




const {
  Client,
  GatewayIntentBits,
  ChannelType,
  PermissionsBitField,
  PermissionFlagsBits
} = require("discord.js");

require("dotenv").config();

// ==========================================
// CONFIGURATION
// ==========================================

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

const PREFIX = "!";
const OWNER_ID = process.env.OWNER_ID;

// ==========================================
// ROLES
// ==========================================

const ROLES = [
  { name: "Founder", color: "#FF0000", admin: true },
  { name: "Owner", color: "#E74C3C" },
  { name: "Co Owner", color: "#FF4500" },
  { name: "Management", color: "#9B59B6" },
  { name: "Head Admin", color: "#E67E22" },
  { name: "Admin", color: "#E74C3C" },
  { name: "Senior Moderator", color: "#3498DB" },
  { name: "Moderator", color: "#2980B9" },
  { name: "Trial Moderator", color: "#1ABC9C" },
  { name: "Support Team", color: "#2ECC71" },
  { name: "Developer", color: "#00BFFF" },
  { name: "Staff", color: "#8E44AD" },
  { name: "Content Creator", color: "#F1C40F" },
  { name: "Partner", color: "#E91E63" },
  { name: "Booster", color: "#FF73FA" },
  { name: "Whitelisted", color: "#16A085" },
  { name: "Member", color: "#95A5A6" },
  { name: "Police Department", color: "#2980B9" },
  { name: "Medic Department", color: "#E84393" },
  { name: "Mechanic", color: "#F39C12" },
  { name: "T.S.O", color: "#34495E" },
  { name: "Gang Leader", color: "#C0392B" },
  { name: "Vagos", color: "#F1C40F" },
  { name: "Red Alpha", color: "#C0392B" },
  { name: "Muted", color: "#555555" }
];

// ==========================================
// PERMISSIONS
// ==========================================

const STAFF = [
  "Founder",
  "Owner",
  "Co Owner",
  "Management",
  "Head Admin",
  "Admin",
  "Senior Moderator",
  "Moderator",
  "Developer",
  "Staff"
];

function getOverwrites(guild, roleMap, allowedRoles = []) {
  const overwrites = [
    {
      id: guild.roles.everyone.id,
      deny: [PermissionFlagsBits.ViewChannel]
    }
  ];

  const access = [...new Set([...STAFF, ...allowedRoles])];

  for (const name of access) {
    const role = roleMap[name];
    if (!role) continue;

    overwrites.push({
      id: role.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.Connect,
        PermissionFlagsBits.Speak
      ]
    });
  }

  return overwrites;
}

// ==========================================
// SERVER STRUCTURE
// ==========================================

const CATEGORIES = [

  // ADMINISTRATION - FIRST
  {
    name: "Administration",
    private: true,
    channels: [
      ["staff-chat", "text"],
      ["staff-management", "text"],
      ["staff-announcement", "text"],
      ["staff-commands", "text"],
      ["admin-logs", "text"],
      ["mod-logs", "text"],
      ["security-logs", "text"],
      ["message-logs", "text"],
      ["voice-logs", "text"],
      ["member-logs", "text"],
      ["reports", "text"],
      ["staff-application", "text"],
      ["admin-meeting", "voice"]
    ]
  },

  {
    name: "Partners",
    channels: [
      ["🤝・apex-store", "text"],
      ["🤝・samp-unity", "text"]
    ]
  },

  {
    name: "Important",
    channels: [
      ["🌍・about-us", "text"],
      ["📢・announcement", "text"],
      ["🔮・supporters", "text"],
      ["🍀・pick-a-role", "text"],
      ["📚・rules-rp", "text"],
      ["📕・discord-rules", "text"],
      ["⚖️・rules-punishments", "text"],
      ["🎁・giveaways", "text"],
      ["🏛️・apply-staff", "text"],
      ["📁・alpha-archive", "text"],
      ["🎥・content-creator", "text"]
    ]
  },

  {
    name: "Meeting Place",
    channels: [
      ["📡・chat-meeting", "text"],
      ["Meeting General", "voice"]
    ]
  },

  {
    name: "Private Voice",
    private: true,
    channels: [
      ["✨・Very Important People", "voice"],
      ["🏡・Family 1", "voice"],
      ["🏡・Family 2", "voice"],
      ["🏡・Family 3", "voice"],
      ["DGST", "voice"]
    ]
  },

  {
    name: "Chilling",
    channels: [
      ["⚠️・Join To Make Your Voice", "voice"],
      ["🔊・Voice 1", "voice"],
      ["🔊・Voice 2", "voice"],
      ["🔊・Voice 3", "voice"],
      ["🔊・Voice 4", "voice"]
    ]
  },

  {
    name: "General",
    channels: [
      ["💬・dardacha", "text"],
      ["🤖・command", "text"],
      ["📸・media", "text"],
      ["💡・suggestions", "text"]
    ]
  },

  {
    name: "Contact Support",
    channels: [
      ["🛑・banned", "text"],
      ["🛑・wanted", "text"],
      ["🎫・ticket", "text"],
      ["📞・Waiting Help", "voice"],
      ["💡・Find Solution 1", "voice"],
      ["💡・Find Solution 2", "voice"]
    ]
  },

  {
    name: "ROLEPLAY PLACE",
    channels: [
      ["🔔・announce-rp", "text"],
      ["🔄・server-stats", "text"],
      ["🗺️・safe-zone", "text"],
      ["📌・connect", "text"],
      ["🎊・event-idea", "text"],
      ["🖼️・pictures", "text"],
      ["🖥️・dev-logs", "text"],
      ["get-my-role", "text"]
    ]
  },

  {
    name: "Police Department",
    private: true,
    access: ["Police Department"],
    channels: [
      ["👮・Radio", "voice"],
      ["police-chat", "text"],
      ["police-announcements", "text"]
    ]
  },

  {
    name: "Medic Department",
    private: true,
    access: ["Medic Department"],
    channels: [
      ["🚑・Ems VC", "voice"],
      ["ems-chat", "text"]
    ]
  },

  {
    name: "Mechanic",
    private: true,
    access: ["Mechanic"],
    channels: [
      ["🔧・Mechanic VC", "voice"],
      ["mechanic-chat", "text"]
    ]
  },

  {
    name: "T.S.O",
    private: true,
    access: ["T.S.O"],
    channels: [
      ["📄・tso VC", "voice"],
      ["tso-chat", "text"]
    ]
  },

  {
    name: "Dashboard Illegal",
    private: true,
    access: ["Gang Leader"],
    channels: [
      ["📢・announce-illegal", "text"],
      ["📜・rules-illegal", "text"],
      ["🛑・gang-warn", "text"],
      ["📬・brakage-request", "text"],
      ["📜・alpha-gangs", "text"],
      ["💬・chat-illegal", "text"],
      ["💵・task-gang", "text"]
    ]
  },

  {
    name: "Gangs Place",
    private: true,
    access: ["Vagos", "Red Alpha"],
    channels: [
      ["🟡・Vagos", "voice"],
      ["🔴・Red Alpha", "voice"]
    ]
  },

  {
    name: "Sleeping",
    channels: [
      ["😴・AFK", "voice"]
    ]
  },

  {
    name: "KAWALIS",
    private: true,
    channels: [
      ["✨・Red Alpha Room", "voice"]
    ]
  }
];

// ==========================================
// CREATE ALL ROLES
// ==========================================

async function createAllRoles(guild) {
  const roleMap = {};

  for (const data of ROLES) {
    const role = await guild.roles.create({
      name: data.name,
      color: data.color,
      permissions: data.admin
        ? [PermissionFlagsBits.Administrator]
        : [],
      hoist: [
        "Founder",
        "Owner",
        "Co Owner",
        "Management",
        "Head Admin",
        "Admin",
        "Moderator",
        "Police Department",
        "Medic Department",
        "Mechanic"
      ].includes(data.name),
      mentionable: true,
      reason: "Alpha Roleplay rebuild"
    });

    roleMap[data.name] = role;
  }

  // Arrange role hierarchy
  const positions = Object.keys(roleMap).map((name, index) => ({
    role: roleMap[name].id,
    position: ROLES.length - index
  }));

  await guild.roles.setPositions(positions);

  return roleMap;
}

// ==========================================
// CREATE ALL CATEGORIES AND CHANNELS
// ==========================================

async function createAllChannels(guild, roleMap) {
  for (const data of CATEGORIES) {

    let overwrites = [];

    if (data.private) {
      overwrites = getOverwrites(
        guild,
        roleMap,
        data.access || []
      );
    }

    const category = await guild.channels.create({
      name: data.name,
      type: ChannelType.GuildCategory,
      permissionOverwrites: overwrites,
      reason: "Alpha Roleplay rebuild"
    });

    for (const [name, type] of data.channels) {

      const channel = await guild.channels.create({
        name,
        type: type === "voice"
          ? ChannelType.GuildVoice
          : ChannelType.GuildText,
        parent: category.id,
        reason: "Alpha Roleplay rebuild"
      });

      if (data.private) {
        await channel.lockPermissions();
      }
    }

    console.log(`Created category: ${data.name}`);
  }
}

// ==========================================
// DELETE OLD SERVER STRUCTURE
// ==========================================

async function deleteOldStructure(guild) {
  const botMember = await guild.members.fetchMe();

  // Fetch all channels
  const channels = await guild.channels.fetch();

  // Delete normal channels first
  for (const channel of channels.values()) {
    if (!channel) continue;
    if (channel.type === ChannelType.GuildCategory) continue;

    await channel.delete("Alpha Roleplay full rebuild");
  }

  // Delete categories
  const categories = await guild.channels.fetch();

  for (const channel of categories.values()) {
    if (!channel) continue;
    if (channel.type !== ChannelType.GuildCategory) continue;

    await channel.delete("Alpha Roleplay full rebuild");
  }

  // Delete old roles
  const roles = await guild.roles.fetch();

  for (const role of roles.values()) {
    if (
      role.id === guild.id ||
      role.managed ||
      role.position >= botMember.roles.highest.position
    ) continue;

    await role.delete("Alpha Roleplay full rebuild");
  }
}

// ==========================================
// SINGLE COMMAND: !restore
// ==========================================

client.on("messageCreate", async message => {
  if (!message.guild || message.author.bot) return;

  if (message.content.trim().toLowerCase() !== "!restore") {
    return;
  }

  // Only configured owner
  if (!OWNER_ID || message.author.id !== OWNER_ID) {
    return message.reply("❌ Only the bot owner can use this command.");
  }

  const guild = message.guild;

  // Check permissions before starting
  const botMember = await guild.members.fetchMe();

  if (!botMember.permissions.has(PermissionFlagsBits.Administrator)) {
    return message.reply(
      "❌ Give the bot Administrator permission first."
    );
  }

  // Check bot role hierarchy
  const highestBotRole = botMember.roles.highest.position;
  const undeletable = guild.roles.cache.filter(role =>
    role.id !== guild.id &&
    !role.managed &&
    role.position >= highestBotRole
  );

  if (undeletable.size > 0) {
    return message.reply(
      "❌ Move the bot role above all removable server roles first."
    );
  }

  // DM must be available because command channel will be deleted
  try {
    await message.author.send(
      `⚠️ Starting full rebuild of **${guild.name}**.`
    );
  } catch {
    return message.reply(
      "❌ Open your Discord DMs before using this command."
    );
  }

  try {
    console.log("Starting Alpha Roleplay rebuild...");

    await message.reply(
      "🔄 **Alpha Roleplay rebuild started!** Check your DMs for progress."
    );

    // 1. DELETE EVERYTHING OLD
    await deleteOldStructure(guild);

    // 2. CREATE NEW ROLES
    const roleMap = await createAllRoles(guild);

    // 3. CREATE NEW CHANNELS
    await createAllChannels(guild, roleMap);

    // 4. SUCCESS
    await message.author.send(
      `✅ **${guild.name} rebuilt successfully!**\n\n` +
      "✔ Old channels deleted\n" +
      "✔ Old categories deleted\n" +
      "✔ Old removable roles deleted\n" +
      "✔ New roles created\n" +
      "✔ New categories created\n" +
      "✔ New channels created\n" +
      "✔ Administration placed at the top\n\n" +
      "⭐ Alpha Roleplay is ready!"
    );

    console.log("Alpha Roleplay rebuild completed!");

  } catch (error) {
    console.error("REBUILD ERROR:", error);

    try {
      await message.author.send(
        "❌ **Rebuild stopped!**\n\n" +
        "Check the terminal for the error. " +
        "Some old channels may already be deleted."
      );
    } catch {}
  }
});

// ==========================================
// READY
// ==========================================

client.once("ready", () => {
  console.log("--------------------------------");
  console.log(`Bot: ${client.user.tag}`);
  console.log("Alpha Roleplay System Online");
  console.log("Command: !restore");
  console.log("--------------------------------");
});

// ==========================================
// LOGIN
// ==========================================

if (!process.env.TOKEN || !OWNER_ID) {
  console.error("Missing TOKEN or OWNER_ID in .env");
  process.exit(1);
}

client.login(process.env.TOKEN);






















