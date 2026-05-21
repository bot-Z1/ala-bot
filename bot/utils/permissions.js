const config = require('../config');

function isAdmin(member) {
    if (!member) return false;
    if (member.id === config.ADMIN_ID) return true;
    if (member.permissions.has('Administrator')) return true;
    return false;
}

function isModerator(member) {
    if (!member) return false;
    if (isAdmin(member)) return true;
    if (member.permissions.has('KickMembers') || member.permissions.has('BanMembers')) {
        return true;
    }
    return false;
}

function checkPermission(member, requiredLevel) {
    if (requiredLevel === 'admin') return isAdmin(member);
    if (requiredLevel === 'moderator') return isModerator(member);
    return true;
}

module.exports = { isAdmin, isModerator, checkPermission };
