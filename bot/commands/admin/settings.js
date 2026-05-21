const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createEmbed } = require('../../utils/embed');
const { getSettings } = require('../../utils/dataManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('settings')
        .setDescription('عرض إعدادات البوت')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const settings = getSettings();
        const g = settings.general || {};
        const m = settings.moderation || {};
        const gs = settings.general_settings || {};

        await interaction.reply({
            embeds: [createEmbed({
                title: '⚙️ إعدادات البوت',
                fields: [
                    { name: '🌐 اللغة', value: g.language === 'ar' ? 'العربية 🇸🇦' : 'English 🇺🇸', inline: true },
                    { name: '🎨 لون الإمبد', value: g.embedColor || '#5865F2', inline: true },
                    { name: '🤖 المشرف الآلي', value: m.autoMod?.enabled !== false ? '✅ مفعل' : '❌ معطل', inline: true },
                    { name: '👋 الترحيب', value: gs.welcome?.enabled ? `✅ مفعل\nالقناة: <#${gs.welcome.channel || 'غير محدد'}>` : '❌ معطل', inline: true },
                    { name: '🎟️ التذاكر', value: gs.tickets?.enabled !== false ? '✅ مفعل' : '❌ معطل', inline: true },
                    { name: '🏆 المستويات', value: gs.levels?.enabled !== false ? '✅ مفعل' : '❌ معطل', inline: true },
                    { name: '📜 القواعد', value: gs.rules?.enabled ? `✅ <#${gs.rules.channel || 'غير محدد'}>` : '❌ معطل', inline: true },
                    { name: '💬 الرد التلقائي', value: gs.autoReply?.enabled ? '✅ مفعل' : '❌ معطل', inline: true },
                    { name: '📝 التقديم', value: gs.applications?.enabled ? '✅ مفعل' : '❌ معطل', inline: true },
                ],
            })],
        });
    },
};
