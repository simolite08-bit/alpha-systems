



const {
  Client,
  GatewayIntentBits,
  ChannelType,
  PermissionsBitField,
} = require('discord.js');

const TOKEN = 'YOUR_BOT_TOKEN';
const GUILD_ID = 'YOUR_SERVER_ID';
const PREFIX = '!';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// رولات الإدارة في الأعلى، ومن بعدها القطاعات واللاعبين
const RP_ROLES = [
  { name: '👑 Founder', color: '#E74C3C', hoist: true, admin: true },
  { name: '💼 Co-Owner', color: '#E67E22', hoist: true, admin: true },
  { name: '💻 RP Developer', color: '#9B59B6', hoist: true, admin: false },
  { name: '🛡️ Head Admin', color: '#C0392B', hoist: true, admin: false },
  { name: '👮 Admin', color: '#F1C40F', hoist: true, admin: false },
  { name: '🎧 Support / IC Help', color: '#1ABC9C', hoist: true, admin: false },

  { name: '🚓 Police Chief', color: '#1F618D', hoist: true, admin: false },
  { name: '🚔 Police Officer', color: '#2980B9', hoist: true, admin: false },
  { name: '🏥 EMS / Doctor', color: '#E74C3C', hoist: true, admin: false },
  { name: '⚖️ Judge / Lawyer', color: '#D4AC0D', hoist: true, admin: false },
  { name: '🔫 Gang Leader', color: '#8E44AD', hoist: true, admin: false },
  { name: '💎 VIP Citizen', color: '#F39C12', hoist: true, admin: false },
  { name: '🪪 Whitelisted / Citizen', color: '#2ECC71', hoist: true, admin: false },
  { name: '👤 Visitor', color: '#95A5A6', hoist: false, admin: false },
];

// رومات الإدارة أولاً في الأعلى، ومن بعدها باقي الفئات
const RP_CATEGORIES = [
  {
    name: '🛡️ STAFF & LOGS',
    privateStaff: true,
    textChannels: [
      '💬・staff-chat',
      '📢・staff-announcements',
      '📝・rp-punishments',
      '📊・server-logs',
    ],
    voiceChannels: ['🔊・Admin Room', '🔊・Staff Meeting'],
  },
  {
    name: '🏛️ CITY INFO & RULES',
    privateStaff: false,
    textChannels: [
      '👋・city-welcome',
      '📜・rp-rules',
      '📢・city-news',
      '🔄・patch-notes',
      '🔗・connect-server',
    ],
    voiceChannels: [],
  },
  {
    name: '🏙️ CITY SQUARE (IC / OOC)',
    privateStaff: false,
    textChannels: [
      '💬・ooc-chat',
      '📱・twitter-ic',
      '📰・classifieds-ads',
      '📸・city-gallery',
      '💡・city-suggestions',
    ],
    voiceChannels: [],
  },
  {
    name: '📋 APPLICATIONS & SUPPORT',
    privateStaff: false,
    textChannels: [
      '🪪・whitelist-apply',
      '💼・job-applications',
      '📩・open-ticket',
      '🐛・bug-reports',
      '⚖️・ban-appeals',
    ],
    voiceChannels: [],
  },
  {
    name: '🚨 FACTIONS & GANGS',
    privateStaff: false,
    textChannels: [
      '🚓・lapd-hq',
      '🏥・ems-hospital',
      '⚖️・justice-court',
      '🔫・gang-territory',
      '🛒・black-market',
    ],
    voiceChannels: [],
  },
  {
    name: '🔊 CITY VOICE',
    privateStaff: false,
    textChannels: [],
    voiceChannels: [
      '🔊・City Plaza 1',
      '🔊・City Plaza 2',
      '🚓・Police Radio',
      '🏥・EMS Dispatch',
      '⏳・Support Waiting',
    ],
  },
];

client.once('ready', () => {
  console.log(`✅ RP Setup Bot ready as ${client.user.tag} — use ${PREFIX}setup`);
});

client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.guild) return;
  if (GUILD_ID && message.guild.id !== GUILD_ID) return;
  if (!message.content.startsWith(PREFIX)) return;

  const args = message.content.slice(PREFIX.length).trim().split(/\s+/);
  const cmd = args.shift()?.toLowerCase();
  if (cmd !== 'setup') return;

  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply('❌ خاصك صلاحية **Administrator** باش تنفذ هاد الأمر.');
  }

  const msg = await message.reply('⏳ جاري إنشاء رومات الإدارة في الأعلى وباقي الرولات والرومات...');

  try {
    const guild = message.guild;
    const roleMap = new Map();

    // 1. إنشاء الرولات
    for (const r of RP_ROLES) {
      let existing = guild.roles.cache.find((x) => x.name === r.name);
      if (!existing) {
        existing = await guild.roles.create({
          name: r.name,
          color: r.color,
          hoist: r.hoist,
          permissions: r.admin ? [PermissionsBitField.Flags.Administrator] : [],
          reason: 'MTA:SA Roleplay Setup',
        });
      }
      roleMap.set(r.name, existing);
    }

    // 2. ترتيب رولات الإدارة في الأعلى
    const botMember = await guild.members.fetchMe();
    const maxAllowedPosition = Math.max(1, botMember.roles.highest.position - 1);

    const orderedRoles = RP_ROLES
      .map((r) => roleMap.get(r.name))
      .filter(Boolean);

    const positionUpdates = orderedRoles.map((role, index) => ({
      role,
      position: Math.max(1, maxAllowedPosition - index),
    }));

    if (positionUpdates.length > 0) {
      await guild.roles.setPositions(positionUpdates);
    }

    // 3. إنشاء الفئات والرومات بالترتيب (رومات الإدارة أولاً في الأعلى)
    const staffList = [
      '👑 Founder',
      '💼 Co-Owner',
      '💻 RP Developer',
      '🛡️ Head Admin',
      '👮 Admin',
      '🎧 Support / IC Help',
    ];

    for (const cat of RP_CATEGORIES) {
      const overwrites = [];

      if (cat.privateStaff) {
        overwrites.push({
          id: guild.roles.everyone.id,
          deny: [PermissionsBitField.Flags.ViewChannel],
        });
        for (const sName of staffList) {
          const sRole = roleMap.get(sName);
          if (sRole) {
            overwrites.push({
              id: sRole.id,
              allow: [
                PermissionsBitField.Flags.ViewChannel,
                PermissionsBitField.Flags.SendMessages,
                PermissionsBitField.Flags.Connect,
              ],
            });
          }
        }
      }

      const category = await guild.channels.create({
        name: cat.name,
        type: ChannelType.GuildCategory,
        permissionOverwrites: overwrites,
      });

      for (const tName of cat.textChannels) {
        await guild.channels.create({
          name: tName,
          type: ChannelType.GuildText,
          parent: category.id,
          permissionOverwrites: overwrites,
        });
      }

      for (const vName of cat.voiceChannels) {
        await guild.channels.create({
          name: vName,
          type: ChannelType.GuildVoice,
          parent: category.id,
          permissionOverwrites: overwrites,
        });
      }
    }

    await msg.edit('✅ تم إنشاء رومات الإدارة في الأعلى وجميع رولات ورومات السيرفر بنجاح!');
  } catch (err) {
    console.error(err);
    await msg.edit('❌ وقع خطأ. تأكد أن رول البوت فالأعلى فالسيرفر وعندو Administrator.');
  }
});

client.login(TOKEN);





















