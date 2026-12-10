
## Features included
- Welcome embed in the configured welcome channel
- Ticket panel with 6 types: General Support, Player Report, Staff Report, Purchase Support, Ban Appeal, Staff Application
- Ticket Team access; Staff Manager also gets access to Staff Application tickets
- Ticket close button
- Logs dashboard and event logs in the existing Logs channel
- Suggestions with 👍 / 👎 and one vote per member per suggestion
- Moderation: warn, warnings, clearwarns, ban, unban, kick, timeout, untimeout
- Admin-only /close and /open channel commands
- Admin-only /embed

## 1. Requirements
Install Node.js 18.18+ (Node.js 20 LTS recommended).

## 2. Discord Developer Portal
Create an application and bot, then:
1. Copy the Bot Token.
2. Copy the Application ID (Client ID).
3. Enable **Server Members Intent** and **Message Content Intent** in Bot > Privileged Gateway Intents.
4. Invite the bot with `bot` and `applications.commands` scopes.
5. Give it permissions to Manage Channels, View Channels, Send Messages, Embed Links, Read Message History, Manage Messages (optional), Ban Members, Kick Members, Moderate Members, and Manage Roles only if you later add role assignment.

The bot's role must be above roles it needs to moderate. Discord's role hierarchy still applies.

## 3. Configure
Copy `.env.example` to `.env` and fill:
- `DISCORD_TOKEN`
- `CLIENT_ID`
- `GUILD_ID`

All channel IDs, role IDs and image URLs already supplied are in `src/config.js`.

## 4. Install and deploy
In the project folder run:
```bash
npm install
npm run deploy
npm start
```

## 5. Post the ticket panel
In the configured Ticket Panel channel (`1580673469853728965`), send:
```text
!setup-tickets
```
The bot will post the ticket category selector. Only an Administrator can run this command.

## Important notes
- The Logs Dashboard is created automatically in the configured Logs channel when the bot starts.
- Ticket channels are created under category `1580687379428020305`.
- Ticket ownership and votes/warnings are stored locally in the `data/` folder. Keep that folder when updating the bot.
- Suggestions are submitted using `/suggest`.
- `/close` and `/open` affect the current channel for `@everyone`; they do not hide the channel.
- The 7 role IDs supplied are allowed to use moderation commands. The Staff Manager role also has moderation permission because it was included in that list.
- Welcome and logs need the bot to have access to their channels.
- If you change code or config, restart the bot.

## Security
Never share your bot token. If it was exposed, reset it in the Discord Developer Portal.
