const { Events } = require('discord.js');
const { logActivity } = require('../utils/logger');
const { getSettings, saveUser, getSection } = require('../utils/dataManager');
const config = require('../config');

module.exports = {
    name: Events.MessageCreate,
    async execute(message, client) {
        if (message.author.bot) return;
        if (!message.guild) return;

        const settings = getSettings();
        const autoMod = settings.moderation?.autoMod || {};
        const levels = settings.general_settings?.levels || {};

        // Level system
        if (levels.enabled !== false) {
            try {
                const xpGain = (levels.xpPerMessage || 10) * (levels.xpMultiplier || 1);
                const userData = saveUser(message.author.id, {
                    username: message.author.tag,
                    xp: (getUserXP(message.author.id) || 0) + xpGain,
                    messages: (getUserMessages(message.author.id) || 0) + 1,
                });
                const newLevel = Math.floor((userData.xp || 0) / 100);
                if (newLevel !== userData.level) {
                    saveUser(message.author.id, { level: newLevel });
                    if (levels.levelUpMessage) {
                        const lvlChannel = levels.levelUpChannel ?
                            message.guild.channels.cache.get(levels.levelUpChannel) : message.channel;
                        if (lvlChannel) {
                            let msg = levels.levelUpMessage;
                            msg = msg.replace('{user}', message.author.toString());
                            msg = msg.replace('{level}', newLevel);
                            await lvlChannel.send(msg);
                        }
                    }
                }
            } catch (error) { console.error('Error updating level:', error); }
        }

        // AutoMod
        if (autoMod.enabled !== false) {
            const badWords = autoMod.badWords || [];
            const messageContent = message.content.toLowerCase();

            // Check bad words
            for (const word of badWords) {
                if (messageContent.includes(word.toLowerCase())) {
                    if (autoMod.actions?.deleteMessage !== false) {
                        await message.delete().catch(() => {});
                    }
                    if (autoMod.actions?.alertChannel) {
                        await message.channel.send({
                            content: `${message.author} ⚠️ ممنوع استخدام كلمات غير لائقة!`,
                        }).then(msg => setTimeout(() => msg.delete(), 5000));
                    }
                    if (autoMod.actions?.timeoutMember) {
                        const duration = (autoMod.actions?.timeoutDuration || 60) * 1000;
                        await message.member.timeout(duration).catch(() => {});
                    }
                    await logActivity(message.guildId, 'automod-badword', message.author.tag, `كلمة محظورة: ${word}`, 'AutoMod');
                    break;
                }
            }

            // Anti-links
            if (autoMod.antiLinks?.enabled) {
                const urlRegex = /https?:\/\/[^\s]+/g;
                if (urlRegex.test(message.content)) {
                    const allowed = autoMod.antiLinks.allowedDomains || [];
                    const isAllowed = allowed.some(d => message.content.includes(d));
                    if (!isAllowed && !message.member.permissions.has('Administrator')) {
                        await message.delete().catch(() => {});
                        await message.channel.send({
                            content: `${message.author} ⚠️ ممنوع إرسال روابط!`,
                        }).then(msg => setTimeout(() => msg.delete(), 5000));
                        await logActivity(message.guildId, 'automod-link', message.author.tag, `إرسال رابط محظور`, 'AutoMod');
                    }
                }
            }
        }
    },
};

function getUserXP(userId) {
    const { getUser } = require('../utils/dataManager');
    const user = getUser(userId);
    return user ? user.xp || 0 : 0;
}

function getUserMessages(userId) {
    const { getUser } = require('../utils/dataManager');
    const user = getUser(userId);
    return user ? user.messages || 0 : 0;
}
