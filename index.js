









const {
  Client,
  GatewayIntentBits,
  ChannelType,
  PermissionsBitField,
  ColorResolvable,
} = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

const TOKEN = 'YOUR_BOT_TOKEN_HERE';
const PREFIX = '!';

// ترتيب الرولات من الفوق لتحت (President أحمر في القمة)
const ROLES_CONFIG = [
  { name: '👑 President', color: '#FF0000', admin: true },
  { name: '🛡️ Head Admin', color: '#E63946', admin: true },
  { name: '⚔️ Admin', color: '#F77F00', admin: true },
  { name: '💻 Developer', color: '#3A86FF', admin: true },
  { name: '🛠️ Support', color: '#4CC9F0', admin: false },

  { name: '👮 LSPD Chief', color: '#1D4ED8', admin: false },
  { name: '🚓 LSPD Officer', color: '#3B82F6', admin: false },
  { name: '🚑 EMS Director', color: '#DC2626', admin: false },
  { name: '🩺 EMS Medic', color: '#F87171', admin: false },
  { name: '🏛️ Mayor / Gov', color: '#9333EA', admin: false },
  { name: '🔧 Mechanic', color: '#D97706', admin: false },

  // العصابات الخمس
  { name: '🟢 Grove Boss', color: '#15803D', admin: false },
  { name: '🌿 Grove Member', color: '#22C55E', admin: false },

  { name: '🔵 Crips Boss', color: '#0284C7', admin: false },
  { name: '💧 Crips Member', color: '#38BDF8', admin: false },

  { name: '🔴 Bloods Boss', color: '#991B1B', admin: false },
  { name: '🩸 Bloods Member', color: '#EF4444', admin: false },

  { name: '🟣 Ballas Boss', color: '#6B21A8', admin: false },
  { name: '💜 Ballas Member', color: '#A855F7', admin: false },

  { name: '🟡 Vagos Boss', color: '#CA8A04', admin: false },
  { name: '⚡ Vagos Member', color: '#FACC15', admin: false },

  // رول العضو الأساسي (ضروري باش يشوف الرومات)
  { name: '✅ Member', color: '#2B2D42', admin: false },
  { name: '🤖 Bots', color: '#64748B', admin: false },
];

// بناء الكاتيكوريات والرومات مع قفلها على @everyone
function buildServerStructure(rolesMap, guildId) {
  const memberRoleId = rolesMap.get('✅ Member').id;
  const presidentId = rolesMap.get('👑 President').id;
  const headAdminId = rolesMap.get('🛡️ Head Admin').id;
  const adminId = rolesMap.get('⚔️ Admin').id;
  const devId = rolesMap.get('💻 Developer').id;
  const supportId = rolesMap.get('🛠️ Support').id;

  const lspdChiefId = rolesMap.get('👮 LSPD Chief').id;
  const lspdOfficerId = rolesMap.get('🚓 LSPD Officer').id;
  const emsDirectorId = rolesMap.get('🚑 EMS Director').id;
  const emsMedicId = rolesMap.get('🩺 EMS Medic').id;
  const mayorId = rolesMap.get('🏛️ Mayor / Gov').id;
  const mechId = rolesMap.get('🔧 Mechanic').id;

  const staffIds = [presidentId, headAdminId, adminId, devId, supportId];

  // صلاحية افتراضية: الكل مسدود حتى ياخد ✅ Member
  const lockedByDefault = [
    {
      id: guildId,
      deny: [PermissionsBitField.Flags.ViewChannel],
    },
    {
      id: memberRoleId,
      allow: [PermissionsBitField.Flags.ViewChannel],
    },
    ...staffIds.map((id) => ({
      id,
      allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages],
    })),
  ];

  // رومات خاصة بالستاف فقط
  const staffOnlyOverwrites = [
    {
      id: guildId,
      deny: [PermissionsBitField.Flags.ViewChannel],
    },
    {
      id: memberRoleId,
      deny: [PermissionsBitField.Flags.ViewChannel],
    },
    ...staffIds.map((id) => ({
      id,
      allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages],
    })),
  ];

  // دالة مساعدة لرومات العصابات (خاص بأعضاء العصابة والستاف)
  function gangOverwrites(bossRoleId, memberGangRoleId) {
    return [
      {
        id: guildId,
        deny: [PermissionsBitField.Flags.ViewChannel],
      },
      {
        id: memberRoleId,
        deny: [PermissionsBitField.Flags.ViewChannel],
      },
      {
        id: bossRoleId,
        allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages],
      },
      {
        id: memberGangRoleId,
        allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages],
      },
      ...staffIds.map((id) => ({
        id,
        allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages],
      })),
    ];
  }

  return [
    {
      name: '🛡️ STAFF ZONE',
      overwrites: staffOnlyOverwrites,
      channels: [
        { name: 'staff-announcements', type: ChannelType.GuildText },
        { name: 'staff-chat', type: ChannelType.GuildText },
        { name: 'admin-reports', type: ChannelType.GuildText },
        { name: 'dev-updates', type: ChannelType.GuildText },
        { name: 'logs', type: ChannelType.GuildText },
        { name: 'Staff Meeting', type: ChannelType.GuildVoice },
      ],
    },
    {
      name: '📌 INFO & RP RULES',
      overwrites: lockedByDefault,
      channels: [
        { name: 'welcome', type: ChannelType.GuildText },
        { name: 'server-rules', type: ChannelType.GuildText },
        { name: 'ip-and-guide', type: ChannelType.GuildText },
        { name: 'announcements', type: ChannelType.GuildText },
        { name: 'changelogs', type: ChannelType.GuildText },
      ],
    },
    {
      name: '🏙️ CITY & COMMUNITY',
      overwrites: lockedByDefault,
      channels: [
        { name: 'general-chat', type: ChannelType.GuildText },
        { name: 'city-ads', type: ChannelType.GuildText },
        { name: 'media-clips', type: ChannelType.GuildText },
        { name: 'suggestions', type: ChannelType.GuildText },
        { name: 'tickets', type: ChannelType.GuildText },
        { name: 'General VC', type: ChannelType.GuildVoice },
        { name: 'Waiting Support', type: ChannelType.GuildVoice },
      ],
    },
    {
      name: '👮 FACTIONS (LSPD / EMS / GOV / MECH)',
      overwrites: lockedByDefault,
      channels: [
        { name: 'faction-news', type: ChannelType.GuildText },
        { name: 'faction-apply', type: ChannelType.GuildText },
        { name: 'lspd-chat', type: ChannelType.GuildText },
        { name: 'ems-chat', type: ChannelType.GuildText },
        { name: 'gov-court', type: ChannelType.GuildText },
        { name: 'mechanic-shop', type: ChannelType.GuildText },
        { name: 'LSPD Radio', type: ChannelType.GuildVoice },
        { name: 'EMS Radio', type: ChannelType.GuildVoice },
      ],
    },
    {
      name: '🟢 GROVE STREET',
      overwrites: gangOverwrites(
        rolesMap.get('🟢 Grove Boss').id,
        rolesMap.get('🌿 Grove Member').id
      ),
      channels: [
        { name: 'grove-chat', type: ChannelType.GuildText },
        { name: 'grove-orders', type: ChannelType.GuildText },
        { name: 'Grove VC', type: ChannelType.GuildVoice },
      ],
    },
    {
      name: '🔵 CRIPS',
      overwrites: gangOverwrites(
        rolesMap.get('🔵 Crips Boss').id,
        rolesMap.get('💧 Crips Member').id
      ),
      channels: [
        { name: 'crips-chat', type: ChannelType.GuildText },
        { name: 'crips-orders', type: ChannelType.GuildText },
        { name: 'Crips VC', type: ChannelType.GuildVoice },
      ],
    },
    {
      name: '🔴 BLOODS',
      overwrites: gangOverwrites(
        rolesMap.get('🔴 Bloods Boss').id,
        rolesMap.get('🩸 Bloods Member').id
      ),
      channels: [
        { name: 'bloods-chat', type: ChannelType.GuildText },
        { name: 'bloods-orders', type: ChannelType.GuildText },
        { name: 'Bloods VC', type: ChannelType.GuildVoice },
      ],
    },
    {
      name: '🟣 BALLAS',
      overwrites: gangOverwrites(
        rolesMap.get('🟣 Ballas Boss').id,
        rolesMap.get('💜 Ballas Member').id
      ),
      channels: [
        { name: 'ballas-chat', type: ChannelType.GuildText },
        { name: 'ballas-orders', type: ChannelType.GuildText },
        { name: 'Ballas VC', type: ChannelType.GuildVoice },
      ],
    },
    {
      name: '🟡 VAGOS',
      overwrites: gangOverwrites(
        rolesMap.get('🟡 Vagos Boss').id,
        rolesMap.get('⚡ Vagos Member').id
      ),
      channels: [
        { name: 'vagos-chat', type: ChannelType.GuildText },
        { name: 'vagos-orders', type: ChannelType.GuildText },
        { name: 'Vagos VC', type: ChannelType.GuildVoice },
      ],
    },
  ];
}

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.guild) return;
  if (!message.content.startsWith(PREFIX)) return;

  const args = message.content.slice(PREFIX.length).trim().split(/\s+/);
  const command = args.shift().toLowerCase();

  if (command === 'setup-mta') {
    // يسمح فقط لصاحب السيرفر أو من لديه Administrator
    if (
      message.author.id !== message.guild.ownerId &&
      !message.member.permissions.has(PermissionsBitField.Flags.Administrator)
    ) {
      return message.reply('❌ هاد الأمر خاص بالإدارة العليا فقط.');
    }

    const statusMsg = await message.reply(
      '⚠️ غادي نبدا نمسح الرومات والرولات القديمة ونبني هيكلة MTA Roleplay الجديدة...'
    );

    try {
      // 1. حذف جميع الرومات الحالية
      const existingChannels = await message.guild.channels.fetch();
      for (const [, ch] of existingChannels) {
        if (ch) {
          await ch.delete('MTA Roleplay reset').catch(() => null);
        }
      }

      // 2. حذف الرولات القابلة للحذف (غير @everyone ورولات البوتات المربوطة بالتكامل)
      const existingRoles = await message.guild.roles.fetch();
      for (const [, role] of existingRoles) {
        if (role && role.editable && role.id !== message.guild.id && !role.managed) {
          await role.delete('MTA Roleplay reset').catch(() => null);
        }
      }

      // 3. إنشاء الرولات الجديدة من التحت للفوق باش الترتيب يطلع مطابق
      const rolesMap = new Map();
      const reversedRoles = [...ROLES_CONFIG].reverse();

      for (const r of reversedRoles) {
        const createdRole = await message.guild.roles.create({
          name: r.name,
          color: r.color,
          hoist: true,
          permissions: r.admin ? [PermissionsBitField.Flags.Administrator] : [],
          reason: 'MTA Roleplay setup',
        });
        rolesMap.set(r.name, createdRole);
      }

      // 4. إنشاء الكاتيكوريات والرومات بصلاحيات مغلقة حتى ياخد ✅ Member
      const structure = buildServerStructure(rolesMap, message.guild.id);

      for (const cat of structure) {
        const categoryChannel = await message.guild.channels.create({
          name: cat.name,
          type: ChannelType.GuildCategory,
          permissionOverwrites: cat.overwrites,
        });

        for (const ch of cat.channels) {
          await message.guild.channels.create({
            name: ch.name,
            type: ch.type,
            parent: categoryChannel.id,
            permissionOverwrites: cat.overwrites,
          });
        }
      }

      await statusMsg.edit(
        '✅ ساليت! تم مسح القديم وبناء رولات ورومات MTA Roleplay والعصابات بنجاح.'
      ).catch(() => null);
    } catch (err) {
      console.error(err);
      await message.channel.send('❌ وقع خطأ أثناء التنفيذ، تأكد أن رول البوت فوق الرولات اللي كيحاول يمسحها ويمتلك صلاحية Administrator.');
    }
  }
});

client.login(TOKEN);



























