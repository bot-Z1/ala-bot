const { Events, EmbedBuilder } = require('discord.js');
const { createEmbed } = require('../utils/embed');
const { logActivity } = require('../utils/logger');
const { saveBot, getBots } = require('../utils/dataManager');

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction, client) {
        // Handle modal submission for adding bot
        if (interaction.isModalSubmit() && interaction.customId === 'add_bot_modal') {
            const botName = interaction.fields.getTextInputValue('bot_name');
            const botInvite = interaction.fields.getTextInputValue('bot_invite');
            const botDesc = interaction.fields.getTextInputValue('bot_description') || 'بدون وصف';

            // Validate invite URL
            if (!botInvite.includes('discord.com/oauth2/authorize') && !botInvite.includes('discord.gg')) {
                return interaction.reply({
                    embeds: [createEmbed({
                        color: '#ED4245',
                        title: '❌ رابط غير صحيح',
                        description: 'الرجاء إدخال رابط دعوة صحيح من Discord',
                    })],
                    ephemeral: true,
                });
            }

            // Save bot info
            const botId = `bot-${Date.now()}`;
            saveBot(botId, {
                name: botName,
                invite: botInvite,
                description: botDesc,
                addedBy: interaction.user.tag,
                addedAt: new Date().toISOString(),
                status: 'pending',
            });

            await logActivity(
                interaction.guildId,
                'bot-add',
                interaction.user.tag,
                `طلب إضافة بوت: ${botName}`,
                interaction.user.tag
            );

            await interaction.reply({
                embeds: [createEmbed({
                    color: '#57F287',
                    title: '✅ تم إرسال طلب الإضافة',
                    description: `البوت: **${botName}**\nالوصف: ${botDesc}\n\nسيتم مراجعة الطلب وإضافة البوت قريباً`,
                })],
                ephemeral: true,
            });

            // Send to bots channel if configured
            const { getSettings } = require('../utils/dataManager');
            const settings = getSettings();
            const botsChannel = settings.general_settings?.bots?.channel;
            if (botsChannel) {
                const channel = interaction.guild.channels.cache.get(botsChannel);
                if (channel) {
                    const embed = new EmbedBuilder()
                        .setColor('#5865F2')
                        .setTitle(`🤖 بوت جديد: ${botName}`)
                        .setDescription(botDesc)
                        .addFields(
                            { name: '📎 رابط الدعوة', value: `[اضغط هنا](${botInvite})`, inline: true },
                            { name: '👤 أضافه', value: interaction.user.tag, inline: true },
                            { name: '📅 التاريخ', value: new Date().toLocaleString('ar-SA'), inline: true }
                        )
                        .setFooter({ text: 'علا - بوت دسكورد' })
                        .setTimestamp();

                    await channel.send({ embeds: [embed] });
                }
            }
        }

        // Handle button click for adding bot
        if (interaction.isButton() && interaction.customId === 'add_bot_button') {
            const { SlashCommandBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');

            const modal = new ModalBuilder()
                .setCustomId('add_bot_modal')
                .setTitle('➕ إضافة بوت للسيرفر');

            const botNameInput = new TextInputBuilder()
                .setCustomId('bot_name')
                .setLabel('اسم البوت')
                .setStyle(TextInputStyle.Short)
                .setPlaceholder('مثال: Music Bot')
                .setRequired(true);

            const botInviteInput = new TextInputBuilder()
                .setCustomId('bot_invite')
                .setLabel('رابط دعوة البوت')
                .setStyle(TextInputStyle.Short)
                .setPlaceholder('https://discord.com/oauth2/authorize?...')
                .setRequired(true);

            const botDescInput = new TextInputBuilder()
                .setCustomId('bot_description')
                .setLabel('وصف البوت (اختياري)')
                .setStyle(TextInputStyle.Paragraph)
                .setPlaceholder('وصف مختصر لوظيفة البوت...')
                .setRequired(false);

            const row1 = new ActionRowBuilder().addComponents(botNameInput);
            const row2 = new ActionRowBuilder().addComponents(botInviteInput);
            const row3 = new ActionRowBuilder().addComponents(botDescInput);

            modal.addComponents(row1, row2, row3);

            await interaction.showModal(modal);
        }

        // Handle slash commands
        if (!interaction.isChatInputCommand()) return;

        const command = client.commands.get(interaction.commandName);

        if (!command) {
            return interaction.reply({
                embeds: [createEmbed({
                    color: '#ED4245',
                    title: '❌ خطأ',
                    description: 'هذا الأمر مو موجود!',
                })],
                ephemeral: true,
            });
        }

        try {
            await command.execute(interaction);
        } catch (error) {
            console.error(`Error executing ${interaction.commandName}:`, error);
            await interaction.reply({
                embeds: [createEmbed({
                    color: '#ED4245',
                    title: '❌ خطأ في تنفيذ الأمر',
                    description: error.message,
                })],
                ephemeral: true,
            });
        }
    },
};
