const { Events } = require('discord.js');
const { createEmbed } = require('../utils/embed');
const { logActivity } = require('../utils/logger');
const { getSettings } = require('../utils/dataManager');

module.exports = {
    name: Events.GuildMemberAdd,
    async execute(member, client) {
        const guildId = member.guild.id;
        await logActivity(guildId, 'join', `${member.user.tag} (${member.user.id})`, 'دخل السيرفر');

        const settings = getSettings();
        const welcome = settings.general_settings?.welcome || {};
        const general = settings.general || {};

        // Welcome message
        if (welcome.enabled && welcome.channel) {
            const channel = member.guild.channels.cache.get(welcome.channel);
            if (channel) {
                let message = welcome.message || 'مرحباً {user}!';
                message = message.replace('{user}', member.user.toString());
                message = message.replace('{server}', member.guild.name);

                if (welcome.embedEnabled) {
                    await channel.send({
                        embeds: [createEmbed({
                            color: general.embedColor || '#5865F2',
                            title: '👋 عضو جديد!',
                            description: message,
                            thumbnail: member.user.displayAvatarURL(),
                        })],
                    });
                } else {
                    await channel.send(message);
                }
            }
        }

        // Auto-role
        if (welcome.autoRole) {
            const role = member.guild.roles.cache.get(welcome.autoRole);
            if (role) await member.roles.add(role).catch(() => {});
        }

        // General auto-roles for users
        if (general.autoRoles?.users?.length) {
            for (const roleId of general.autoRoles.users) {
                const role = member.guild.roles.cache.get(roleId);
                if (role) await member.roles.add(role).catch(() => {});
            }
        }
    },
};
