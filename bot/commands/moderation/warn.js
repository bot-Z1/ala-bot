const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createEmbed } = require('../../utils/embed');
const { logActivity } = require('../../utils/logger');
const { saveUser, getUser } = require('../../utils/dataManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('warn')
        .setDescription('تحذير مستخدم')
        .addUserOption(o => o.setName('user').setDescription('المستخدم المراد تحذيره').setRequired(true))
        .addStringOption(o => o.setName('reason').setDescription('سبب التحذير').setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        if (!interaction.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
            return interaction.reply({ embeds: [createEmbed({ color: '#ED4245', title: '❌ خطأ', description: 'ما عندك صلاحية التحذير!' })], ephemeral: true });
        }

        const user = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason') || 'بدون سبب';

        try {
            const userData = getUser(user.id);
            const warnings = (userData ? userData.warnings || 0 : 0) + 1;
            saveUser(user.id, { warnings, username: user.tag });
            await logActivity(interaction.guildId, 'warn', `${user.tag} (${user.id})`, `السبب: ${reason}`, interaction.user.tag);
            await interaction.reply({ embeds: [createEmbed({ color: '#FEE75C', title: '⚠️ تم التحذير', fields: [
                { name: 'المستخدم', value: `${user.tag}`, inline: true },
                { name: 'بواسطة', value: `${interaction.user.tag}`, inline: true },
                { name: 'السبب', value: reason },
            ]})] });
        } catch (error) {
            await interaction.reply({ embeds: [createEmbed({ color: '#ED4245', title: '❌ فشل التحذير', description: error.message })], ephemeral: true });
        }
    },
};
