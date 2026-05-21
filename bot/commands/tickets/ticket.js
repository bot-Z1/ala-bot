const { SlashCommandBuilder, ChannelType, PermissionFlagsBits } = require('discord.js');
const { createEmbed } = require('../../utils/embed');
const { logActivity } = require('../../utils/logger');
const { saveTicket, getTickets } = require('../../utils/dataManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ticket')
        .setDescription('نظام التذاكر')
        .addSubcommand(subcommand =>
            subcommand
                .setName('open')
                .setDescription('فتح تذكرة جديدة'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('close')
                .setDescription('إغلاق التذكرة'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('add')
                .setDescription('إضافة مستخدم للتذكرة')
                .addUserOption(option =>
                    option.setName('user')
                        .setDescription('المستخدم')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('remove')
                .setDescription('إزالة مستخدم من التذكرة')
                .addUserOption(option =>
                    option.setName('user')
                        .setDescription('المستخدم')
                        .setRequired(true))),

    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();

        if (subcommand === 'open') {
            const category = await interaction.guild.channels.create({
                name: `تذكرة-${interaction.user.username}`,
                type: ChannelType.GuildText,
                permissionOverwrites: [
                    {
                        id: interaction.guild.roles.everyone,
                        deny: [PermissionFlagsBits.ViewChannel],
                    },
                    {
                        id: interaction.user.id,
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages],
                    },
                    {
                        id: interaction.member.roles.highest.id,
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages],
                    },
                ],
            });

            const ticketId = `ticket-${Date.now()}`;
            saveTicket(ticketId, {
                userId: interaction.user.id,
                username: interaction.user.tag,
                channelId: category.id,
                status: 'open',
                createdAt: new Date().toISOString(),
            });

            await logActivity(
                interaction.guildId,
                'ticket-open',
                interaction.user.tag,
                `فتح تذكرة: ${category.name}`,
                interaction.user.tag
            );

            await category.send({
                embeds: [createEmbed({
                    title: '🎟️ تذكرة دعم فني',
                    description: `مرحباً ${interaction.user}!\nفريق الدعم بيساعدك قريباً.\n\nلاغلاق التذكرة اكتب: \`/ticket close\``,
                })],
            });

            await interaction.reply({
                embeds: [createEmbed({
                    color: '#57F287',
                    title: '✅ تم فتح التذكرة',
                    description: `تم إنشاء التذكرة: ${category}`,
                })],
                ephemeral: true,
            });
        }

        if (subcommand === 'close') {
            const channel = interaction.channel;
            if (!channel.name.startsWith('تذكرة-') && !channel.name.startsWith('ticket-')) {
                return interaction.reply({
                    embeds: [createEmbed({
                        color: '#ED4245',
                        title: '❌ خطأ',
                        description: 'هذا الأمر يشتغل فقط في قنوات التذاكر!',
                    })],
                    ephemeral: true,
                });
            }

            await logActivity(
                interaction.guildId,
                'ticket-close',
                interaction.user.tag,
                `إغلاق تذكرة: ${channel.name}`,
                interaction.user.tag
            );

            await interaction.reply({
                embeds: [createEmbed({
                    color: '#57F287',
                    title: '✅ تم إغلاق التذكرة',
                    description: 'بيتم إغلاق التذكرة خلال 5 ثواني...',
                })],
            });

            setTimeout(() => channel.delete(), 5000);
        }

        if (subcommand === 'add') {
            const user = interaction.options.getUser('user');
            await interaction.channel.permissionOverwrites.edit(user.id, {
                ViewChannel: true,
                SendMessages: true,
            });

            await interaction.reply({
                embeds: [createEmbed({
                    color: '#57F287',
                    title: '✅ تم إضافة المستخدم',
                    description: `تم إضافة ${user} للتذكرة`,
                })],
            });
        }

        if (subcommand === 'remove') {
            const user = interaction.options.getUser('user');
            await interaction.channel.permissionOverwrites.edit(user.id, {
                ViewChannel: false,
                SendMessages: false,
            });

            await interaction.reply({
                embeds: [createEmbed({
                    color: '#57F287',
                    title: '✅ تم إزالة المستخدم',
                    description: `تم إزالة ${user} من التذكرة`,
                })],
            });
        }
    },
};
