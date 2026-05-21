require('dotenv').config();

module.exports = {
    TOKEN: process.env.BOT_TOKEN,
    CLIENT_ID: process.env.CLIENT_ID,
    CLIENT_SECRET: process.env.CLIENT_SECRET,
    OAUTH2_REDIRECT_URI: process.env.OAUTH2_REDIRECT_URI,
    ADMIN_ID: process.env.ADMIN_DISCORD_ID,
    PREFIX: '/',
    COLORS: {
        EMBED: '#5865F2',
        SUCCESS: '#57F287',
        WARNING: '#FEE75C',
        ERROR: '#ED4245',
        INFO: '#5865F2',
    },
    BAD_WORDS: [
        'كلمة_سيئة_1',
        'كلمة_سيئة_2',
    ],
};
