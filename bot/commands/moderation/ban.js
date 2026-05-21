const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createEmbed } = require('../../utils/embed');
const { logActivity } = require('../../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('حظر مستخدم من السيرفر')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('المستخدم المراد حظره')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('سبب الحظر')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

    async execute(interaction) {
        if (!interaction.member.permissions.has(PermissionFlagsBits.BanMembers)) {
            return interaction.reply({
                embeds: [createEmbed({
                    color: '#ED4245',
                    title: '❌ خطأ',
                    description: 'ما عندك صلاحية الحظر!',
                })],
                ephemeral: true,
            });
        }

        const user = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason') || 'بدون سبب';

        try {
            await interaction.guild.members.ban(user, { reason });

            await logActivity(
                interaction.guildId,
                'ban',
                `${user.tag} (${user.id})`,
                `السبب: ${reason}`,
                interaction.user.tag
            );

            await interaction.reply({
                embeds: [createEmbed({
                    color: '#ED4245',
                    title: '🔨 تم الحظر',
                    fields: [
                        { name: 'المستخدم', value: `${user.tag}`, inline: true },
                        { name: 'بواسطة', value: `${interaction.user.tag}`, inline: true },
                        { name: 'السبب', value: reason },
                    ],
                })],
            });
        } catch (error) {
            await interaction.reply({
                embeds: [createEmbed({
                    color: '#ED4245',
                    title: '❌ فشل الحظر',
                    description: error.message,
                })],
                ephemeral: true,
            });
        }
    },
};
