const { Events } = require('discord.js');
const { logActivity } = require('../utils/logger');

module.exports = {
    name: Events.GuildMemberRemove,
    async execute(member, client) {
        await logActivity(
            member.guild.id,
            'leave',
            `${member.user.tag} (${member.user.id})`,
            'خرج من السيرفر'
        );
    },
};
