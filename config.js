
require("dotenv").config();

module.exports = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  guildId: process.env.GUILD_ID,

  serverName: "CAPITAL ROLEPLAY",
  accentColor: 0x00FFFF,

  channels: {
    welcome: "1580673428992557116",
    logs: "1580673486203129970",
    suggestions: "1580688548560904254",
    ticketPanel: "1580673469853728965"
  },

  roles: {
    ticketTeam: "1580673361565192263",
    staffManager: "1580686951340839105",
    moderation: [
      "1580686951340839105",
      "1580673356913442937",
      "1580673354015178883",
      "1580673352471806065",
      "1580673351037231239",
      "1580673349804228720",
      "1580673348860641412"
    ]
  },

  ticketCategoryId: "1580687379428020305",

  images: {
    welcome: "https://cdn.discordapp.com/attachments/1579836238096109588/1580683820020006962/1F970D2D-5528-4821-84B1-B1CDAEC1F5CB.png?ex=6b1c5e06&is=6b1b0c86&hm=869e72f0e7adc4d8d6d654db4117893c4a8d9d79cf73773a97463ee0e892d7f6&",
    ticket: "https://cdn.discordapp.com/attachments/1579836238096109588/1580683985145831544/5473ACF4-8A05-4AED-9326-13EBECE2D892.png?ex=6b1c5e2d&is=6b1b0cad&hm=81c036fe66275736cc5a78de1213b645a7796eaf5d0cbabb531d7a408706a2fb&",
    logo: "https://cdn.discordapp.com/attachments/1580673486203129970/1580688128107352185/01136CE6-2E0B-4D02-A63A-BEAFC1025AF2.png?ex=6b1c6209&is=6b1b1089&hm=c92e41c74daecacd9f47d1e18cdda9eb901c2875a8bf7a283dba8d0bec46fe16&"
  },

  welcomeText: [
    "ð WELCOME TO CAPITAL ROLEPLAY",
    "",
    "Welcome {user}! ð",
    "",
    "We're excited to have you here!",
    "",
    "Get ready to explore, meet new people, create your own story, and enjoy an amazing Roleplay experience.",
    "",
    "ð Don't forget to:",
    "- Read the server rules",
    "- Check the important channels",
    "- Respect all members",
    "- Have fun and enjoy your journey!",
    "",
    "ð Welcome to the family!",
    "",
    "Capital Roleplay â Your Story Starts Here."
  ].join("\n")
};
