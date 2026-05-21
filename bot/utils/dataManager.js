const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data');

function readJSON(filename) {
    const filePath = path.join(dataDir, filename);
    try {
        if (!fs.existsSync(filePath)) return null;
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch (error) {
        console.error(`Error reading ${filename}:`, error.message);
        return null;
    }
}

function writeJSON(filename, data) {
    const filePath = path.join(dataDir, filename);
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
        return true;
    } catch (error) {
        console.error(`Error writing ${filename}:`, error.message);
        return false;
    }
}

function deepMerge(target, source) {
    const output = { ...target };
    for (const key of Object.keys(source)) {
        if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
            output[key] = deepMerge(target[key] || {}, source[key]);
        } else {
            output[key] = source[key];
        }
    }
    return output;
}

// Logs
function getLogs() { return readJSON('logs.json') || []; }

function addLog(type, user, details, moderator = null) {
    const logs = getLogs();
    logs.unshift({ id: Date.now(), type, user, details, moderator, timestamp: new Date().toISOString() });
    if (logs.length > 1000) logs.pop();
    writeJSON('logs.json', logs);
    return logs[0];
}

// Settings
function getSettings() { return readJSON('settings.json') || {}; }

function saveSettings(newSettings) {
    const current = getSettings();
    const updated = deepMerge(current, newSettings);
    writeJSON('settings.json', updated);
    return updated;
}

function getSection(section) { return getSettings()[section] || {}; }

function saveSection(section, data) {
    const settings = getSettings();
    settings[section] = deepMerge(settings[section] || {}, data);
    writeJSON('settings.json', settings);
    return settings[section];
}

// Users
function getUsers() { return readJSON('users.json') || {}; }
function getUser(userId) { return getUsers()[userId] || null; }

function saveUser(userId, data) {
    const users = getUsers();
    users[userId] = { ...users[userId], ...data, userId };
    writeJSON('users.json', users);
    return users[userId];
}

// Tickets
function getTickets() { return readJSON('tickets.json') || {}; }

function saveTicket(ticketId, data) {
    const tickets = getTickets();
    tickets[ticketId] = { ...tickets[ticketId], ...data, ticketId };
    writeJSON('tickets.json', tickets);
    return tickets[ticketId];
}

// Bots
function getBots() { return readJSON('bots.json') || {}; }

function getBot(botId) { return getBots()[botId] || null; }

function saveBot(botId, data) {
    const bots = getBots();
    bots[botId] = { ...bots[botId], ...data, botId };
    writeJSON('bots.json', bots);
    return bots[botId];
}

function updateBotStatus(botId, status) {
    const bots = getBots();
    if (bots[botId]) {
        bots[botId].status = status;
        writeJSON('bots.json', bots);
        return bots[botId];
    }
    return null;
}

function deleteBot(botId) {
    const bots = getBots();
    delete bots[botId];
    writeJSON('bots.json', bots);
    return true;
}

module.exports = {
    getLogs, addLog,
    getSettings, saveSettings, getSection, saveSection,
    getUsers, getUser, saveUser,
    getTickets, saveTicket,
    getBots, getBot, saveBot, updateBotStatus, deleteBot,
};
