









const fs = require("node:fs");
const path = require("node:path");
const {
  Client, GatewayIntentBits, Partials, EmbedBuilder, ActionRowBuilder,
  ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, ChannelType,
  PermissionFlagsBits, AuditLogEvent
} = require("discord.js");
const config = require("./config");

const DATA_DIR = path.join(__dirname, "..", "data");
const WARN_FILE = path.join(DATA_DIR, "warnings.json");
const STATE_FILE = path.join(DATA_DIR, "state.json");
fs.mkdirSync(DATA_DIR, { recursive: true });

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; }
}
function writeJson(file, data) { fs.writeFileSync(file, JSON.stringify(data, null, 2)); }
const warnings = readJson(WARN_FILE, {});
const state = readJson(STATE_FILE, { events: [], dashboardMessageId: null, suggestionVotes: {} });

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildModeration
  ],
  partials: [Partials.Message, Partials.Channel, Partials.User]
});

const ticketTypes = [
  { label: "General Support", value: "general", description: "General help and questions" },
  { label: "Player Report", value: "player_report", description: "Report a player" },
  { label: "Staff Report", value: "staff_report", description: "Report a staff member" },
  { label: "Purchase Support", value: "purchase", description: "Help with a purchase" },
  { label: "Ban Appeal", value: "ban_appeal", description: "Appeal a server ban" },
  { label: "Staff Application", value: "staff_apply", description: "Apply to join the staff team" }
];

function baseEmbed(title, description) {
  return new EmbedBuilder().setColor(config.accentColor).setTitle(title)
    .setDescription(description).setFooter({ text: config.serverName, iconURL: config.images.logo })
    .setThumbnail(config.images.logo).setTimestamp();
}
function isMod(member) {
  return member.permissions.has(PermissionFlagsBits.Administrator) ||
    config.roles.moderation.some(id => member.roles.cache.has(id));
}
function isTicketStaff(member, staffApply = false) {
  return member.permissions.has(PermissionFlagsBits.Administrator) ||
    member.roles.cache.has(config.roles.ticketTeam) ||
    (staffApply && member.roles.cache.has(config.roles.staffManager));
}
async function logEvent(guild, type, description, actor = null) {
  const event = { type, description, actor: actor ? `${actor.tag} (${actor.id})` : "Unknown", at: Date.now() };
  state.events.unshift(event);
  state.events = state.events.slice(0, 100);
  writeJson(STATE_FILE, state);
  const channel = await guild.channels.fetch(config.channels.logs).catch(() => null);
  if (channel) {
    const e = baseEmbed(`ð ${type}`, description).addFields({ name: "Responsible", value: event.actor });
    await channel.send({ embeds: [e] }).catch(() => {});
  }
  await refreshDashboard(guild);
}
function dashboardEmbed(guild) {
  const count = t => state.events.filter(e => e.type === t).length;
  const latest = state.events.slice(0, 5).map(e => `â¢ **${e.type}** â ${e.description.slice(0, 90)}`).join("\n") || "No events recorded yet.";
  return baseEmbed("ð CAPITAL ROLEPLAY â LOGS DASHBOARD",
    `**Server:** ${guild.name}\n**Members:** ${guild.memberCount}\n\n**Recent activity**\n${latest}`)
    .addFields(
      { name: "Joins", value: String(count("Join")), inline: true },
      { name: "Leaves", value: String(count("Leave")), inline: true },
      { name: "Bans", value: String(count("Ban")), inline: true },
      { name: "Unbans", value: String(count("Unban")), inline: true },
      { name: "Other logs", value: String(state.events.length), inline: true }
    );
}
function dashboardRows() {
  return [new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId("logs:joins").setLabel("Joins").setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId("logs:leaves").setLabel("Leaves").setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId("logs:bans").setLabel("Bans").setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId("logs:unbans").setLabel("Unbans").setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId("logs:back").setLabel("Back").setStyle(ButtonStyle.Primary)
  )];
}
async function refreshDashboard(guild) {
  const channel = await guild.channels.fetch(config.channels.logs).catch(() => null);
  if (!channel) return;
  let msg = state.dashboardMessageId ? await channel.messages.fetch(state.dashboardMessageId).catch(() => null) : null;
  if (!msg) {
    msg = await channel.send({ embeds: [dashboardEmbed(guild)], components: dashboardRows() }).catch(() => null);
    if (msg) { state.dashboardMessageId = msg.id; writeJson(STATE_FILE, state); }
  } else {
    await msg.edit({ embeds: [dashboardEmbed(guild)], components: dashboardRows() }).catch(() => {});
  }
}
async function sendTicketPanel(channel) {
  const menu = new StringSelectMenuBuilder().setCustomId("ticket:create")
    .setPlaceholder("Select a ticket category")
    .addOptions(ticketTypes.map(t => ({ label: t.label, value: t.value, description: t.description })));
  const embed = baseEmbed("ð« CAPITAL ROLEPLAY â SUPPORT CENTER",
    "Choose the category that matches your request.\n\nOur team will assist you as soon as possible.");
  embed.setImage(config.images.ticket);
  await channel.send({ embeds: [embed], components: [new ActionRowBuilder().addComponents(menu)] });
}
async function createTicket(interaction, type) {
  const existing = interaction.guild.channels.cache.find(c =>
    c.type === ChannelType.GuildText && c.topic === `ticket-owner:${interaction.user.id}`);
  if (existing) return interaction.reply({ content: `You already have an open ticket: ${existing}`, ephemeral: true });

  const info = ticketTypes.find(t => t.value === type);
  const safeName = interaction.user.username.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 18) || "member";
  const channel = await interaction.guild.channels.create({
    name: `${type}-${safeName}`.slice(0, 90),
    type: ChannelType.GuildText,
    parent: config.ticketCategoryId,
    topic: `ticket-owner:${interaction.user.id};ticket-type:${type}`,
    permissionOverwrites: [
      { id: interaction.guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
      { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles] },
      { id: config.roles.ticketTeam, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
      { id: client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageChannels] }
    ]
  });
  if (type === "staff_apply") {
    await channel.permissionOverwrites.edit(config.roles.staffManager, {
      ViewChannel: true, SendMessages: true, ReadMessageHistory: true
    }).catch(() => {});
  }
  const close = new ButtonBuilder().setCustomId("ticket:close").setLabel("Close Ticket").setStyle(ButtonStyle.Danger);
  const welcome = baseEmbed(`ð« ${info.label}`, `Hello ${interaction.user}!\n\nPlease explain your request below. A member of the team will be with you shortly.`);
  if (type === "staff_apply") {
    welcome.setDescription(`Hello ${interaction.user}!\n\n**Staff Application**\nPlease answer these questions in this ticket:\n1. What is your age?\n2. What is your timezone and usual activity time?\n3. Why do you want to join our staff team?\n4. Do you have previous staff experience?\n5. How would you handle a rule-breaking player?\n\nA Staff Manager will review your application.`);
  }
  welcome.setImage(config.images.ticket);
  await channel.send({ content: `${interaction.user} <@&${config.roles.ticketTeam}>${type === "staff_apply" ? ` <@&${config.roles.staffManager}>` : ""}`,
    embeds: [welcome], components: [new ActionRowBuilder().addComponents(close)] });
  await interaction.reply({ content: `Your ticket has been created: ${channel}`, ephemeral: true });
  await logEvent(interaction.guild, "Ticket Open", `${interaction.user.tag} opened ${info.label} (${channel})`, interaction.user);
}
async function closeTicket(interaction) {
  const channel = interaction.channel;
  const ownerMatch = channel.topic?.match(/ticket-owner:(\d+)/);
  if (!ownerMatch) return interaction.reply({ content: "This is not a ticket channel.", ephemeral: true });
  const staffApply = channel.topic.includes("ticket-type:staff_apply");
  const ownerId = ownerMatch[1];
  if (interaction.user.id !== ownerId && !isTicketStaff(interaction.member, staffApply))
    return interaction.reply({ content: "You cannot close this ticket.", ephemeral: true });
  await channel.permissionOverwrites.edit(ownerId, { SendMessages: false }).catch(() => {});
  await interaction.reply({ content: "Ticket closed. Staff can reopen it by using /open or manage channel permissions.", ephemeral: false });
  await logEvent(interaction.guild, "Ticket Close", `${channel.name} closed by ${interaction.user.tag}`, interaction.user);
}

client.once("ready", async () => {
  console.log(`Logged in as ${client.user.tag}`);
  const guild = await client.guilds.fetch(config.guildId).catch(() => null);
  if (!guild) return console.error("Guild not found. Check GUILD_ID and bot access.");
  await refreshDashboard(guild);
  const panel = await guild.channels.fetch(config.channels.ticketPanel).catch(() => null);
  if (panel && !panel.topic?.includes("ticket-panel-sent")) {
    // Do not auto-post repeatedly: use /setup-panels once via console log instructions.
    console.log("Ticket panel channel found. Use the setup command described in README or send !setup-tickets as Administrator.");
  }
});

client.on("guildMemberAdd", async member => {
  const channel = await member.guild.channels.fetch(config.channels.welcome).catch(() => null);
  if (!channel) return;
  const description = config.welcomeText.replace("{user}", `${member}`);
  const embed = baseEmbed("ð WELCOME TO CAPITAL ROLEPLAY", description).setImage(config.images.welcome);
  await channel.send({ content: `${member}`, embeds: [embed] });
  await logEvent(member.guild, "Join", `${member.user.tag} joined the server`, member.user);
});
client.on("guildMemberRemove", async member => {
  await logEvent(member.guild, "Leave", `${member.user.tag} left the server`, member.user);
});
client.on("guildBanAdd", async ban => {
  await logEvent(ban.guild, "Ban", `${ban.user.tag} was banned`, null);
});
client.on("guildBanRemove", async ban => {
  await logEvent(ban.guild, "Unban", `${ban.user.tag} was unbanned`, null);
});
client.on("messageDelete", async message => {
  if (!message.guild || message.author?.bot) return;
  await logEvent(message.guild, "Message Delete", `A message by ${message.author?.tag || "Unknown"} was deleted in #${message.channel?.name || "unknown"}`, null);
});
client.on("messageUpdate", async (oldMessage, newMessage) => {
  if (!newMessage.guild || newMessage.author?.bot || oldMessage.content === newMessage.content) return;
  await logEvent(newMessage.guild, "Message Edit", `A message by ${newMessage.author?.tag || "Unknown"} was edited in #${newMessage.channel?.name || "unknown"}`, null);
});
client.on("guildRoleCreate", role => logEvent(role.guild, "Role Create", `Role ${role.name} was created`));
client.on("guildRoleDelete", role => logEvent(role.guild, "Role Delete", `Role ${role.name} was deleted`));
client.on("channelCreate", channel => { if (channel.guild) logEvent(channel.guild, "Channel Create", `Channel ${channel.name} was created`); });
client.on("channelDelete", channel => { if (channel.guild) logEvent(channel.guild, "Channel Delete", `Channel ${channel.name} was deleted`); });

client.on("interactionCreate", async interaction => {
  try {
    if (interaction.isStringSelectMenu() && interaction.customId === "ticket:create") {
      return createTicket(interaction, interaction.values[0]);
    }
    if (interaction.isButton()) {
      if (interaction.customId === "ticket:close") return closeTicket(interaction);
      if (interaction.customId.startsWith("logs:")) {
        const kind = interaction.customId.split(":")[1];
        if (kind === "back") return interaction.update({ embeds: [dashboardEmbed(interaction.guild)], components: dashboardRows() });
        const map = { joins: "Join", leaves: "Leave", bans: "Ban", unbans: "Unban" };
        const events = state.events.filter(e => e.type === map[kind]).slice(0, 15);
        const body = events.length ? events.map(e => `â¢ <t:${Math.floor(e.at / 1000)}:f> â ${e.description}`).join("\n") : "No records found.";
        return interaction.update({ embeds: [baseEmbed(`${map[kind]} Logs`, body)], components: dashboardRows() });
      }
      if (interaction.customId.startsWith("suggest:")) {
        const [, messageId, vote] = interaction.customId.split(":");
        const key = `${messageId}:${interaction.user.id}`;
        if (state.suggestionVotes[key]) return interaction.reply({ content: "You have already voted on this suggestion.", ephemeral: true });
        state.suggestionVotes[key] = vote;
        writeJson(STATE_FILE, state);
        const message = await interaction.channel.messages.fetch(messageId).catch(() => null);
        if (!message) return interaction.reply({ content: "Suggestion not found.", ephemeral: true });
        const old = message.embeds[0];
        const yes = Number(old.fields?.find(f => f.name === "ð Votes")?.value || 0) + (vote === "up" ? 1 : 0);
        const no = Number(old.fields?.find(f => f.name === "ð Votes")?.value || 0) + (vote === "down" ? 1 : 0);
        const updated = EmbedBuilder.from(old).setFields(
          { name: "ð Votes", value: String(yes), inline: true },
          { name: "ð Votes", value: String(no), inline: true }
        );
        await message.edit({ embeds: [updated], components: message.components });
        return interaction.reply({ content: "Your vote has been counted.", ephemeral: true });
      }
    }
    if (!interaction.isChatInputCommand()) return;
    const { commandName, member, guild } = interaction;

    if (commandName === "embed") {
      if (!member.permissions.has(PermissionFlagsBits.Administrator)) return interaction.reply({ content: "Administrator only.", ephemeral: true });
      const e = baseEmbed(interaction.options.getString("title"), interaction.options.getString("description"));
      const image = interaction.options.getString("image");
      if (image) e.setImage(image);
      await interaction.channel.send({ embeds: [e] });
      return interaction.reply({ content: "Embed sent.", ephemeral: true });
    }
    if (commandName === "suggest") {
      const channel = await guild.channels.fetch(config.channels.suggestions).catch(() => null);
      if (!channel) return interaction.reply({ content: "Suggestions channel not found. Check the configured ID.", ephemeral: true });
      const suggestion = interaction.options.getString("suggestion");
      const e = baseEmbed("ð¡ New Suggestion", suggestion).addFields(
        { name: "ð Votes", value: "0", inline: true }, { name: "ð Votes", value: "0", inline: true },
        { name: "Suggested by", value: `${interaction.user}`, inline: true }
      );
      const msg = await channel.send({ embeds: [e] });
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`suggest:${msg.id}:up`).setLabel("ð").setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId(`suggest:${msg.id}:down`).setLabel("ð").setStyle(ButtonStyle.Danger)
      );
      await msg.edit({ components: [row] });
      return interaction.reply({ content: "Your suggestion has been submitted.", ephemeral: true });
    }

    const modCommands = ["warn", "warnings", "clearwarns", "ban", "unban", "kick", "timeout", "untimeout"];
    if (modCommands.includes(commandName) && !isMod(member))
      return interaction.reply({ content: "You do not have permission to use moderation commands.", ephemeral: true });

    if (commandName === "warn") {
      const user = interaction.options.getUser("member");
      const reason = interaction.options.getString("reason");
      (warnings[user.id] ||= []).push({ reason, moderator: interaction.user.tag, at: Date.now() });
      writeJson(WARN_FILE, warnings);
      await user.send(`You received a warning in ${guild.name}. Reason: ${reason}`).catch(() => {});
      await interaction.reply({ content: `${user} has been warned.`, ephemeral: true });
      return logEvent(guild, "Warning", `${user.tag} warned: ${reason}`, interaction.user);
    }
    if (commandName === "warnings") {
      const user = interaction.options.getUser("member");
      const list = warnings[user.id] || [];
      const desc = list.length ? list.map((w, i) => `**${i + 1}.** ${w.reason}\nBy ${w.moderator} â¢ <t:${Math.floor(w.at / 1000)}:f>`).join("\n\n") : "No warnings.";
      return interaction.reply({ embeds: [baseEmbed(`Warnings â ${user.tag}`, desc)], ephemeral: true });
    }
    if (commandName === "clearwarns") {
      const user = interaction.options.getUser("member");
      delete warnings[user.id]; writeJson(WARN_FILE, warnings);
      await interaction.reply({ content: `Warnings cleared for ${user.tag}.`, ephemeral: true });
      return logEvent(guild, "Clear Warnings", `Warnings cleared for ${user.tag}`, interaction.user);
    }
    if (commandName === "ban") {
      const user = interaction.options.getUser("member");
      const reason = interaction.options.getString("reason") || "No reason provided";
      await guild.members.ban(user.id, { reason });
      await interaction.reply({ content: `${user.tag} has been banned.`, ephemeral: true });
      return logEvent(guild, "Ban", `${user.tag}: ${reason}`, interaction.user);
    }
    if (commandName === "unban") {
      const id = interaction.options.getString("userid");
      const reason = interaction.options.getString("reason") || "No reason provided";
      await guild.members.unban(id, reason);
      await interaction.reply({ content: `User ${id} has been unbanned.`, ephemeral: true });
      return logEvent(guild, "Unban", `User ${id}: ${reason}`, interaction.user);
    }
    if (commandName === "kick") {
      const user = interaction.options.getUser("member");
      const reason = interaction.options.getString("reason") || "No reason provided";
      const target = await guild.members.fetch(user.id);
      await target.kick(reason);
      await interaction.reply({ content: `${user.tag} has been kicked.`, ephemeral: true });
      return logEvent(guild, "Kick", `${user.tag}: ${reason}`, interaction.user);
    }
    if (commandName === "timeout") {
      const user = interaction.options.getUser("member");
      const minutes = interaction.options.getInteger("minutes");
      const reason = interaction.options.getString("reason") || "No reason provided";
      const target = await guild.members.fetch(user.id);
      await target.timeout(minutes * 60 * 1000, reason);
      await interaction.reply({ content: `${user.tag} timed out for ${minutes} minutes.`, ephemeral: true });
      return logEvent(guild, "Timeout", `${user.tag} for ${minutes} minutes: ${reason}`, interaction.user);
    }
    if (commandName === "untimeout") {
      const user = interaction.options.getUser("member");
      const reason = interaction.options.getString("reason") || "No reason provided";
      const target = await guild.members.fetch(user.id);
      await target.timeout(null, reason);
      await interaction.reply({ content: `Timeout removed for ${user.tag}.`, ephemeral: true });
      return logEvent(guild, "Untimeout", `${user.tag}: ${reason}`, interaction.user);
    }
    if (commandName === "close" || commandName === "open") {
      if (!member.permissions.has(PermissionFlagsBits.Administrator))
        return interaction.reply({ content: "Administrator only.", ephemeral: true });
      const locked = commandName === "close";
      await interaction.channel.permissionOverwrites.edit(guild.roles.everyone, {
        SendMessages: locked ? false : null
      });
      return interaction.reply({ content: locked ? "ð This channel is now closed for @everyone." : "ð This channel is now open for @everyone." });
    }
  } catch (error) {
    console.error(error);
    const message = "Something went wrong. Check the bot console and permissions.";
    if (interaction.isRepliable()) {
      if (interaction.deferred || interaction.replied) await interaction.followUp({ content: message, ephemeral: true }).catch(() => {});
      else await interaction.reply({ content: message, ephemeral: true }).catch(() => {});
    }
  }
});

// Administrator setup shortcut: !setup-tickets
client.on("messageCreate", async message => {
  if (!message.guild || message.author.bot || message.content !== "!setup-tickets") return;
  if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return;
  if (message.channel.id !== config.channels.ticketPanel) return;
  await sendTicketPanel(message.channel);
  await message.reply("Ticket panel posted.");
});

client.login(config.token);




























