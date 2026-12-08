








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

function ownerOnly(message) {
  return message.author.id === OWNER_ID;
}

function logError(action, error) {
  console.error(`[${action}]`, {
    code: error.code,
    message: error.message,
  });
}

// =====================================
// BACKUP
// =====================================

async function createBackup(guild) {
  await guild.roles.fetch();
  await guild.channels.fetch();

  const roles = guild.roles.cache
    .filter(role => role.id !== guild.id && !role.managed)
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

  fs.mkdirSync(BACKUP_DIR, { recursive: true });

  fs.writeFileSync(
    BACKUP_FILE,
    JSON.stringify(backup, null, 2),
    "utf8"
  );

  return backup;
}

// =====================================
// RESTORE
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
      // Member-specific overwrites cannot be transferred by ID.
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
  roleMap.set(guild.id, guild.roles.everyone);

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
      await wait(350);

    } catch (error) {
      logError(`ROLE ${data.name}`, error);
    }
  }

  // ROLE POSITIONS

  await status.edit("⏳ Organizing role positions...");

  const refreshedMe = await guild.members.fetchMe();

  const editableRoles = backup.roles
    .map(r => roleMap.get(r.id))
    .filter(r => r && r.editable && r.id !== guild.id)
    .sort((a, b) => a.position - b.position);

  for (const role of editableRoles) {
    try {
      await role.setPosition(
        Math.min(
          refreshedMe.roles.highest.position - 1,
          role.position
        )
      );
      await wait(300);
    } catch (error) {
      logError(`POSITION ${role.name}`, error);
    }
  }

  // CREATE CATEGORIES FIRST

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
        refreshedMe.id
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
      await wait(350);

    } catch (error) {
      logError(`CATEGORY ${data.name}`, error);
    }
  }

  // CREATE TEXT AND VOICE CHANNELS

  await status.edit("⏳ Restoring channels...");

  const children = backup.channels
    .filter(c => c.type !== ChannelType.GuildCategory)
    .sort((a, b) => a.position - b.position);

  let completed = 0;

  for (const data of children) {
    try {
      if (
        data.type !== ChannelType.GuildText &&
        data.type !== ChannelType.GuildVoice
      ) continue;

      const parent = channelMap.get(data.parentId);

      const overwrites = buildOverwrites(
        data,
        guild,
        roleMap,
        refreshedMe.id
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
        if (data.bitrate) options.bitrate = data.bitrate;
        if (data.userLimit !== null) {
          options.userLimit = data.userLimit;
        }
      }

      if (!channel) {
        channel = await guild.channels.create(options);
      } else {
        await channel.permissionOverwrites.set(overwrites);
        await channel.edit({
          topic: options.topic,
          nsfw: options.nsfw,
          rateLimitPerUser: options.rateLimitPerUser,
          reason: "Update from backup",
        });
      }

      channelMap.set(data.id, channel);

      completed++;

      if (completed % 5 === 0) {
        await status.edit(
          `⏳ Restoring channels: ${completed}/${children.length}`
        );
      }

      await wait(350);

    } catch (error) {
      logError(`CHANNEL ${data.name}`, error);
    }
  }

  await status.edit(
    "✅ Restore completed! Existing server content was not mass-deleted."
  );
}

// =====================================
// COMMANDS
// =====================================

client.on(Events.MessageCreate, async message => {
  if (message.author.bot || !message.guild) return;

  const command = message.content.trim().toLowerCase();

  if (command !== "!backup" && command !== "!restore") return;

  if (!ownerOnly(message)) {
    return message.reply("❌ Only the owner can use this command.");
  }

  if (command === "!backup") {
    try {
      const status = await message.reply("⏳ Creating backup...");

      const backup = await saveBackup(message.guild);

      const attachment = new AttachmentBuilder(
        Buffer.from(JSON.stringify(backup, null, 2)),
        { name: "server-backup.json" }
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
      await message.reply(`❌ Backup error: ${error.message}`);
    }
  }

  if (command === "!restore") {
    const attachment = message.attachments.find(
      a => a.name?.endsWith(".json")
    );

    if (!attachment) {
      return message.reply(
        "❌ Attach your server-backup.json file with !restore"
      );
    }

    try {
      const status = await message.reply("⏳ Downloading backup...");

      const response = await fetch(attachment.url);

      if (!response.ok) {
        throw new Error("Could not download backup.");
      }

      const backup = await response.json();

      await restoreBackup(message.guild, backup, status);

    } catch (error) {
      logError("RESTORE", error);
      await message.reply(
        `❌ Restore error: ${error.message}`
      );
    }
  }
});

// =====================================
// READY
// =====================================

client.once(Events.ClientReady, () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
  console.log("Commands: !backup | !restore");
});

if (!TOKEN || !OWNER_ID) {
  console.error("❌ TOKEN or OWNER_ID missing in .env");
  process.exit(1);
}

client.login(TOKEN);


























