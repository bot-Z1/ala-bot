const { Events } = require('discord.js');

module.exports = {
    name: Events.ClientReady,
    once: true,
    async execute(client) {
        console.log(`✅ ${client.user.tag} is online!`);
        console.log(`📊 ${client.guilds.cache.size} servers`);
        console.log(`👥 ${client.users.cache.size} users`);

        client.user.setActivity('علا | /help', { type: 'WATCHING' });
    },
};
