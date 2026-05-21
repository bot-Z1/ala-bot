const { SlashCommandBuilder } = require('discord.js');
const { createEmbed } = require('../../utils/embed');
const { getUser, getSettings } = require('../../utils/dataManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('rank')
        .setDescription('عرض مستواك في السيرفر'),

    async execute(interaction) {
        const settings = getSettings();
        const levels = settings.general_settings?.levels || {};

        if (levels.enabled === false) {
            return interaction.reply({
                embeds: [createEmbed({ color: '#ED4245', title: '❌ خطأ', description: 'نظام المستويات معطل!' })],
                ephemeral: true,
            });
        }

        const userData = getUser(interaction.user.id);
        let xp = 0, level = 0, messages = 0;
        if (userData) { xp = userData.xp || 0; level = userData.level || 0; messages = userData.messages || 0; }
        const xpNeeded = level * 100 + 100;

        await interaction.reply({
            embeds: [createEmbed({
                title: `🏆 مستوى ${interaction.user.username}`,
                fields: [
                    { name: 'المستوى', value: `${level}`, inline: true },
                    { name: 'نقاط الخبرة', value: `${xp} / ${xpNeeded}`, inline: true },
                    { name: 'الرسائل', value: `${messages}`, inline: true },
                ],
                thumbnail: interaction.user.displayAvatarURL(),
            })],
        });
    },
};
