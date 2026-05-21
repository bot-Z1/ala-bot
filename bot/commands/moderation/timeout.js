const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const { createEmbed } = require('../../utils/embed');
const { logActivity } = require('../../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('timeout')
        .setDescription('توقيت مستخدم (كتم مؤقت)')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('المستخدم')
                .setRequired(true))
        .addIntegerOption(option =>
            option.setName('duration')
                .setDescription('المدة بالدقائق')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('السبب')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        const user = interaction.options.getUser('user');
        const duration = interaction.options.getInteger('duration');
        const reason = interaction.options.getString('reason') || 'بدون سبب';

        try {
            const member = await interaction.guild.members.fetch(user.id);
            const timeoutMs = duration * 60 * 1000;
            await member.timeout(timeoutMs, reason);

            await logActivity(
                interaction.guildId,
                'timeout',
                `${user.tag} (${user.id})`,
                `المدة: ${duration} دقيقة | السبب: ${reason}`,
                interaction.user.tag
            );

            await interaction.reply({
                embeds: [createEmbed({
                    color: '#FEE75C',
                    title: '⏱️ تم التوقيت',
                    fields: [
                        { name: 'المستخدم', value: `${user.tag}`, inline: true },
                        { name: 'المدة', value: `${duration} دقيقة`, inline: true },
                        { name: 'السبب', value: reason },
                    ],
                })],
            });
        } catch (error) {
            await interaction.reply({
                embeds: [createEmbed({
                    color: '#ED4245',
                    title: '❌ فشل التوقيت',
                    description: error.message,
                })],
                ephemeral: true,
            });
        }
    },
};
