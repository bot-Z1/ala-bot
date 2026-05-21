const { SlashCommandBuilder, PermissionFlagsBits, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('addbot')
        .setDescription('إضافة بوت للسيرفر')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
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
    },
};
