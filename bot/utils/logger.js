const { addLog } = require('./dataManager');

function logActivity(guildId, type, user, details, moderator = null) {
    const log = addLog(type, user, details, moderator);
    console.log(`[LOG] ${type} | ${user} | ${details}`);
    return log;
}

module.exports = { logActivity };
