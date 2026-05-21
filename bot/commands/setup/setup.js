const { SlashCommandBuilder, PermissionFlagsBits, ChannelType, ButtonBuilder, ButtonStyle, ActionRowBuilder, EmbedBuilder } = require('discord.js');
const { createEmbed } = require('../../utils/embed');
const { logActivity } = require('../../utils/logger');
const { saveSettings, getSettings } = require('../../utils/dataManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup')
        .setDescription('إعدادات البوت')
        .addSubcommand(subcommand =>
            subcommand.setName('welcome').setDescription('إعداد رسالة الترحيب')
                .addChannelOption(o => o.setName('channel').setDescription('قناة الترحيب').setRequired(true))
                .addStringOption(o => o.setName('message').setDescription('رسالة الترحيب').setRequired(false)))
        .addSubcommand(subcommand =>
            subcommand.setName('rules').setDescription('إعداد القواعد')
                .addChannelOption(o => o.setName('channel').setDescription('قناة القواعد').setRequired(true))
                .addStringOption(o => o.setName('content').setDescription('محتوى القواعد').setRequired(false)))
        .addSubcommand(subcommand =>
            subcommand.setName('logs').setDescription('إعداد قناة السجلات')
                .addChannelOption(o => o.setName('channel').setDescription('قناة السجلات').setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand.setName('bots').setDescription('إعداد قناة إضافات البوت')
                .addChannelOption(o => o.setName('channel').setDescription('قناة إضافات البوت').setRequired(true))
                .addStringOption(o => o.setName('title').setDescription('عنوان القناة').setRequired(false))
                .addStringOption(o => o.setName('description').setDescription('وصف القناة').setRequired(false)))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();

        if (subcommand === 'welcome') {
            const channel = interaction.options.getChannel('channel');
            const message = interaction.options.getString('message') || 'مرحباً {user} في {server}!';
            saveSettings({ general_settings: { welcome: { enabled: true, channel: channel.id, message } } });
            await logActivity(interaction.guildId, 'setup', interaction.user.tag, `إعداد الترحيب: ${channel.name}`);
            await interaction.reply({ embeds: [createEmbed({ color: '#57F287', title: '✅ تم إعداد الترحيب', description: `قناة الترحيب: ${channel}\nالرسالة: ${message}` })] });
        }

        if (subcommand === 'rules') {
            const channel = interaction.options.getChannel('channel');
            const content = interaction.options.getString('content') || 'القواعد هنا';
            saveSettings({ general_settings: { rules: { enabled: true, channel: channel.id, content } } });
            await logActivity(interaction.guildId, 'setup', interaction.user.tag, `إعداد القواعد: ${channel.name}`);
            await channel.send({ embeds: [createEmbed({ title: '📜 قواعد السيرفر', description: content })] });
            await interaction.reply({ embeds: [createEmbed({ color: '#57F287', title: '✅ تم إعداد القواعد', description: `تم إرسال القواعد في ${channel}` })], ephemeral: true });
        }

        if (subcommand === 'logs') {
            const channel = interaction.options.getChannel('channel');
            saveSettings({ moderation: { logs: { ban: { channel: channel.id }, kick: { channel: channel.id }, warn: { channel: channel.id } } } });
            await logActivity(interaction.guildId, 'setup', interaction.user.tag, `إعداد السجلات: ${channel.name}`);
            await interaction.reply({ embeds: [createEmbed({ color: '#57F287', title: '✅ تم إعداد السجلات', description: `قناة السجلات: ${channel}` })] });
        }

        if (subcommand === 'bots') {
            const channel = interaction.options.getChannel('channel');
            const title = interaction.options.getString('title') || '🤖 إضافات البوت';
            const description = interaction.options.getString('description') || 'أضف بوتات جديدة للسيرفر باستخدام الأزرار أدناه';

            saveSettings({ general_settings: { bots: { enabled: true, channel: channel.id, title, description } } });
            await logActivity(interaction.guildId, 'setup', interaction.user.tag, `إعداد قناة إضافات البوت: ${channel.name}`);

            const embed = new EmbedBuilder()
                .setColor('#5865F2')
                .setTitle(title)
                .setDescription(description)
                .addFields(
                    { name: '📌 كيفية الإضافة', value: 'اضغط على زر "إضافة بوت" وأدخل رابط دعوة البوت' },
                    { name: '⚠️ ملاحظة', value: 'يحتاج البوت أن يكون لديه صلاحية إدارة السيرفر ليتم إضافته' }
                )
                .setFooter({ text: 'علا - بوت دسكورد' })
                .setTimestamp();

            const addBotButton = new ButtonBuilder()
                .setCustomId('add_bot_button')
                .setLabel('➕ إضافة بوت')
                .setStyle(ButtonStyle.Primary)
                .setEmoji('🤖');

            const row = new ActionRowBuilder().addComponents(addBotButton);

            await channel.send({ embeds: [embed], components: [row] });

            await interaction.reply({
                embeds: [createEmbed({
                    color: '#57F287',
                    title: '✅ تم إعداد قناة إضافات البوت',
                    description: `القناة: ${channel}\nتم إرسال رسالة الإضافة`,
                })],
            });
        }
    },
};
