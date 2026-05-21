const { EmbedBuilder } = require('discord.js');
const config = require('../config');

function createEmbed(options = {}) {
    const embed = new EmbedBuilder()
        .setColor(options.color || config.COLORS.EMBED)
        .setTimestamp();

    if (options.title) embed.setTitle(options.title);
    if (options.description) embed.setDescription(options.description);
    if (options.fields) embed.addFields(options.fields);
    if (options.footer) embed.setFooter({ text: options.footer });
    if (options.thumbnail) embed.setThumbnail(options.thumbnail);
    if (options.author) embed.setAuthor(options.author);
    if (options.image) embed.setImage(options.image);

    return embed;
}

module.exports = { createEmbed };
