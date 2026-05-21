const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createEmbed } = require('../../utils/embed');
const { logActivity } = require('../../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('طرد مستخدم من السيرفر')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('المستخدم المراد طرده')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('سبب الطرد')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),

    async execute(interaction) {
        if (!interaction.member.permissions.has(PermissionFlagsBits.KickMembers)) {
            return interaction.reply({
                embeds: [createEmbed({
                    color: '#ED4245',
                    title: '❌ خطأ',
                    description: 'ما عندك صلاحية الطرد!',
                })],
                ephemeral: true,
            });
        }

        const user = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason') || 'بدون سبب';

        try {
            const member = await interaction.guild.members.fetch(user.id);
            await member.kick(reason);

            await logActivity(
                interaction.guildId,
                'kick',
                `${user.tag} (${user.id})`,
                `السبب: ${reason}`,
                interaction.user.tag
            );

            await interaction.reply({
                embeds: [createEmbed({
                    color: '#FEE75C',
                    title: '👢 تم الطرد',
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
                    title: '❌ فشل الطرد',
                    description: error.message,
                })],
                ephemeral: true,
            });
        }
    },
};
