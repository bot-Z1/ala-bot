let allSettings = {};

document.addEventListener('DOMContentLoaded', () => {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
            item.classList.add('active');
            const section = document.getElementById(item.dataset.section);
            if (section) section.classList.add('active');
        });
    });

    // Color picker sync
    syncColorPicker('gen-embed-color', 'gen-embed-color-text');
    syncColorPicker('em-color', 'em-color-text');

    // Tag inputs
    initTagInput('am-badwords', 'badWords');
    initTagInput('am-allowed-domains', 'allowedDomains');
    initTagInput('prot-trusted-bots', 'trustedBots');

    loadAllSettings();
    loadStats();
    loadLogs('all');
});

function syncColorPicker(colorId, textId) {
    const colorInput = document.getElementById(colorId);
    const textInput = document.getElementById(textId);
    if (colorInput && textInput) {
        colorInput.addEventListener('input', () => { textInput.value = colorInput.value; });
        textInput.addEventListener('input', () => {
            if (/^#[0-9A-Fa-f]{6}$/.test(textInput.value)) colorInput.value = textInput.value;
        });
    }
}

function initTagInput(containerId, key) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const input = container.querySelector('.tag-input-field');
    const tagsContainer = container.querySelector('.tags-container');

    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && input.value.trim()) {
            e.preventDefault();
            const tag = document.createElement('span');
            tag.className = 'tag';
            tag.innerHTML = `${input.value.trim()} <span class="tag-remove" onclick="this.parentElement.remove()">&times;</span>`;
            tagsContainer.appendChild(tag);
            input.value = '';
        }
    });
}

function getTags(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return [];
    return Array.from(container.querySelectorAll('.tag')).map(t => t.textContent.replace('×', '').trim());
}

function setTags(containerId, tags) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const tagsContainer = container.querySelector('.tags-container');
    tagsContainer.innerHTML = '';
    (tags || []).forEach(tag => {
        const el = document.createElement('span');
        el.className = 'tag';
        el.innerHTML = `${tag} <span class="tag-remove" onclick="this.parentElement.remove()">&times;</span>`;
        tagsContainer.appendChild(el);
    });
}

async function loadAllSettings() {
    try {
        const res = await fetch('/api/settings');
        allSettings = await res.json();
        loadGeneral();
        loadModCommands();
        loadAutoMod();
        loadProtection();
        loadLogs();
        loadTickets();
        loadWelcome();
        loadUtilityCommands();
        loadAutoReply();
        loadEmbed();
        loadApplications();
        loadColors();
        loadLevels();
        loadRules();
        loadBots();
    } catch (err) { console.error('Error loading settings:', err); }
}

// === ⚙️ عام ===
function loadGeneral() {
    const g = allSettings.general || {};
    const el = (id) => document.getElementById(id);
    if (el('gen-language')) el('gen-language').value = g.language || 'ar';
    if (el('gen-embed-color')) el('gen-embed-color').value = g.embedColor || '#5865F2';
    if (el('gen-embed-color-text')) el('gen-embed-color-text').value = g.embedColor || '#5865F2';
    if (el('gen-embed-title')) el('gen-embed-title').value = g.embedTitle || '';
    if (el('gen-embed-desc')) el('gen-embed-desc').value = g.embedDescription || '';
}

async function saveGeneral() {
    const data = {
        general: {
            language: document.getElementById('gen-language').value,
            embedColor: document.getElementById('gen-embed-color').value,
            embedTitle: document.getElementById('gen-embed-title').value,
            embedDescription: document.getElementById('gen-embed-desc').value,
        }
    };
    await saveSettings(data);
}

// === 🔨 أوامر الإشراف ===
function loadModCommands() {
    const cmds = allSettings.moderation?.commands || {};
    document.querySelectorAll('[data-cmd]').forEach(cb => {
        cb.checked = cmds[cb.dataset.cmd] !== false;
    });
}

async function saveModCommands() {
    const cmds = {};
    document.querySelectorAll('[data-cmd]').forEach(cb => { cmds[cb.dataset.cmd] = cb.checked; });
    await saveSettings({ moderation: { commands: cmds } });
}

// === 🤖 المشرف الآلي ===
function loadAutoMod() {
    const am = allSettings.moderation?.autoMod || {};
    const el = (id) => document.getElementById(id);
    if (el('am-enabled')) el('am-enabled').checked = am.enabled !== false;
    setTags('am-badwords', am.badWords || []);
    if (el('am-action-delete')) el('am-action-delete').checked = am.actions?.deleteMessage !== false;
    if (el('am-action-alert')) el('am-action-alert').checked = am.actions?.alertChannel === true;
    if (el('am-action-timeout')) el('am-action-timeout').checked = am.actions?.timeoutMember === true;
    if (el('am-timeout-duration')) el('am-timeout-duration').value = am.actions?.timeoutDuration || 60;
    if (el('am-spam-enabled')) el('am-spam-enabled').checked = am.antiSpam?.enabled === true;
    if (el('am-spam-threshold')) el('am-spam-threshold').value = am.antiSpam?.threshold || 5;
    if (el('am-links-enabled')) el('am-links-enabled').checked = am.antiLinks?.enabled === true;
    setTags('am-allowed-domains', am.antiLinks?.allowedDomains || []);
    if (el('am-mention-enabled')) el('am-mention-enabled').checked = am.antiMention?.enabled === true;
    if (el('am-mention-threshold')) el('am-mention-threshold').value = am.antiMention?.threshold || 5;
    if (el('am-caps-enabled')) el('am-caps-enabled').checked = am.antiCaps?.enabled === true;
    if (el('am-caps-threshold')) el('am-caps-threshold').value = am.antiCaps?.threshold || 70;
    if (el('am-invite-enabled')) el('am-invite-enabled').checked = am.antiDiscordInvite === true;
}

async function saveAutoMod() {
    const data = {
        moderation: {
            autoMod: {
                enabled: document.getElementById('am-enabled').checked,
                badWords: getTags('am-badwords'),
                actions: {
                    deleteMessage: document.getElementById('am-action-delete').checked,
                    alertChannel: document.getElementById('am-action-alert').checked,
                    timeoutMember: document.getElementById('am-action-timeout').checked,
                    timeoutDuration: parseInt(document.getElementById('am-timeout-duration').value) || 60,
                },
                antiSpam: { enabled: document.getElementById('am-spam-enabled').checked, threshold: parseInt(document.getElementById('am-spam-threshold').value) || 5 },
                antiLinks: { enabled: document.getElementById('am-links-enabled').checked, allowedDomains: getTags('am-allowed-domains') },
                antiMention: { enabled: document.getElementById('am-mention-enabled').checked, threshold: parseInt(document.getElementById('am-mention-threshold').value) || 5 },
                antiCaps: { enabled: document.getElementById('am-caps-enabled').checked, threshold: parseInt(document.getElementById('am-caps-threshold').value) || 70 },
                antiDiscordInvite: document.getElementById('am-invite-enabled').checked,
            }
        }
    };
    await saveSettings(data);
}

// === 🛡️ الحماية ===
function loadProtection() {
    const p = allSettings.moderation?.protection || {};
    const el = (id) => document.getElementById(id);
    if (el('prot-restrict-owner')) el('prot-restrict-owner').checked = p.restrictOwner === true;
    if (el('prot-dashboard-perm')) el('prot-dashboard-perm').value = p.dashboardPermission || 'administrator';
    setTags('prot-trusted-bots', p.trustedBots || []);
}

function addModRole() {
    const list = document.getElementById('prot-mod-roles');
    if (list.querySelector('.empty-state')) list.innerHTML = '';
    const item = document.createElement('div');
    item.className = 'mod-role-item';
    item.innerHTML = `<select><option value="">اختر رتبة...</option></select>
        <button class="btn-remove" onclick="this.parentElement.remove()">حذف</button>`;
    list.appendChild(item);
}

async function saveProtection() {
    const data = {
        moderation: {
            protection: {
                restrictOwner: document.getElementById('prot-restrict-owner').checked,
                dashboardPermission: document.getElementById('prot-dashboard-perm').value,
                trustedBots: getTags('prot-trusted-bots'),
            }
        }
    };
    await saveSettings(data);
}

// === ⏱️ السجلات ===
function loadLogs() {
    const logs = allSettings.moderation?.logs || {};
    Object.keys(logs).forEach(key => {
        const chEl = document.getElementById(`log-${key}-channel`);
        const colEl = document.getElementById(`log-${key}-color`);
        if (chEl && logs[key].channel) chEl.value = logs[key].channel;
        if (colEl && logs[key].color) colEl.value = logs[key].color;
    });
}

async function saveLogs() {
    const logKeys = ['ban','unban','kick','warn','unwarn','timeout','untimeout','nicknameChange',
        'messageDelete','messageEdit','bulkDelete','memberJoin','memberLeave','roleAdd','roleRemove',
        'channelCreate','channelDelete','channelUpdate','threadCreate','threadDelete','threadUpdate',
        'roleCreate','roleDelete','roleUpdate','serverUpdate','emojiUpdate','stickerUpdate',
        'serverInvites','voiceJoin','voiceLeave','voiceMove','voiceState','voiceDisconnect','voiceMute'];
    const logs = {};
    logKeys.forEach(key => {
        const chEl = document.getElementById(`log-${key}-channel`);
        const colEl = document.getElementById(`log-${key}-color`);
        logs[key] = {
            channel: chEl ? chEl.value : '',
            color: colEl ? colEl.value : '#5865F2',
        };
    });
    await saveSettings({ moderation: { logs } });
}

// === 🎟️ التذاكر ===
function loadTickets() {
    const t = allSettings.general_settings?.tickets || {};
    const el = (id) => document.getElementById(id);
    if (el('tkt-enabled')) el('tkt-enabled').checked = t.enabled !== false;
    if (el('tkt-message')) el('tkt-message').value = t.message || '';
    if (el('tkt-claim')) el('tkt-claim').checked = t.claimEnabled === true;
    if (el('tkt-close-reason')) el('tkt-close-reason').checked = t.closeReason !== false;
    if (el('tkt-transcript')) el('tkt-transcript').checked = t.transcriptEnabled !== false;
}

async function saveTickets() {
    await saveSettings({ general_settings: { tickets: {
        enabled: document.getElementById('tkt-enabled').checked,
        message: document.getElementById('tkt-message').value,
        claimEnabled: document.getElementById('tkt-claim').checked,
        closeReason: document.getElementById('tkt-close-reason').checked,
        transcriptEnabled: document.getElementById('tkt-transcript').checked,
    }}});
}

// === 👤 الترحيب ===
function loadWelcome() {
    const w = allSettings.general_settings?.welcome || {};
    const el = (id) => document.getElementById(id);
    if (el('wel-enabled')) el('wel-enabled').checked = w.enabled === true;
    if (el('wel-message')) el('wel-message').value = w.message || '';
    if (el('wel-embed')) el('wel-embed').checked = w.embedEnabled === true;
}

async function saveWelcome() {
    await saveSettings({ general_settings: { welcome: {
        enabled: document.getElementById('wel-enabled').checked,
        channel: document.getElementById('wel-channel').value,
        message: document.getElementById('wel-message').value,
        embedEnabled: document.getElementById('wel-embed').checked,
        autoRole: document.getElementById('wel-auto-role').value,
    }}});
}

// === ⌨️ الأوامر ===
function loadUtilityCommands() {
    const cmds = allSettings.general_settings?.commands || {};
    document.querySelectorAll('[data-ucmd]').forEach(cb => {
        cb.checked = cmds[cb.dataset.ucmd] !== false;
    });
}

async function saveUtilityCommands() {
    const cmds = {};
    document.querySelectorAll('[data-ucmd]').forEach(cb => { cmds[cb.dataset.ucmd] = cb.checked; });
    await saveSettings({ general_settings: { commands: cmds } });
}

// === 💬 الرد التلقائي ===
function loadAutoReply() {
    const ar = allSettings.general_settings?.autoReply || {};
    const el = (id) => document.getElementById(id);
    if (el('ar-enabled')) el('ar-enabled').checked = ar.enabled === true;
    const list = document.getElementById('ar-replies-list');
    if (list) {
        list.innerHTML = '';
        (ar.replies || []).forEach(r => addAutoReplyItem(r.trigger, r.response));
    }
}

function addAutoReply() { addAutoReplyItem('', ''); }

function addAutoReplyItem(trigger = '', response = '') {
    const list = document.getElementById('ar-replies-list');
    if (!list) return;
    const item = document.createElement('div');
    item.className = 'reply-item';
    item.innerHTML = `<input type="text" placeholder="الكلمة" value="${trigger}" class="ar-trigger">
        <input type="text" placeholder="الرد" value="${response}" class="ar-response">
        <button class="btn-remove" onclick="this.parentElement.remove()">حذف</button>`;
    list.appendChild(item);
}

async function saveAutoReply() {
    const replies = [];
    document.querySelectorAll('.reply-item').forEach(item => {
        const trigger = item.querySelector('.ar-trigger').value;
        const response = item.querySelector('.ar-response').value;
        if (trigger) replies.push({ trigger, response });
    });
    await saveSettings({ general_settings: { autoReply: {
        enabled: document.getElementById('ar-enabled').checked, replies,
    }}});
}

// === 🖼️ صانع الإمبد ===
function loadEmbed() {
    const e = allSettings.general_settings?.embed || {};
    const el = (id) => document.getElementById(id);
    if (el('em-title')) el('em-title').value = e.title || '';
    if (el('em-desc')) el('em-desc').value = e.description || '';
    if (el('em-color')) el('em-color').value = e.color || '#5865F2';
    if (el('em-color-text')) el('em-color-text').value = e.color || '#5865F2';
    if (el('em-image')) el('em-image').value = e.image || '';
    if (el('em-thumbnail')) el('em-thumbnail').value = e.thumbnail || '';
    if (el('em-footer')) el('em-footer').value = e.footer || '';
}

async function saveEmbed() {
    await saveSettings({ general_settings: { embed: {
        title: document.getElementById('em-title').value,
        description: document.getElementById('em-desc').value,
        color: document.getElementById('em-color').value,
        image: document.getElementById('em-image').value,
        thumbnail: document.getElementById('em-thumbnail').value,
        footer: document.getElementById('em-footer').value,
    }}});
}

// === 📝 نظام التقديم ===
function loadApplications() {
    const a = allSettings.general_settings?.applications || {};
    const el = (id) => document.getElementById(id);
    if (el('app-enabled')) el('app-enabled').checked = a.enabled === true;
    const list = document.getElementById('app-questions-list');
    if (list) {
        list.innerHTML = '';
        (a.questions || []).forEach(q => addAppQuestionItem(q));
    }
}

function addAppQuestion() { addAppQuestionItem(''); }

function addAppQuestionItem(text = '') {
    const list = document.getElementById('app-questions-list');
    if (!list) return;
    const num = list.children.length + 1;
    const item = document.createElement('div');
    item.className = 'question-item';
    item.innerHTML = `<span class="q-number">${num}</span>
        <input type="text" placeholder="السؤال" value="${text}" class="app-question">
        <button class="btn-remove" onclick="this.parentElement.remove()">حذف</button>`;
    list.appendChild(item);
}

async function saveApplications() {
    const questions = [];
    document.querySelectorAll('.app-question').forEach(input => { if (input.value) questions.push(input.value); });
    await saveSettings({ general_settings: { applications: {
        enabled: document.getElementById('app-enabled').checked,
        channel: document.getElementById('app-channel').value,
        acceptChannel: document.getElementById('app-accept-channel').value,
        rejectChannel: document.getElementById('app-reject-channel').value,
        questions,
    }}});
}

// === 🎨 الألوان ===
function loadColors() {
    const c = allSettings.general_settings?.colors || {};
    const el = (id) => document.getElementById(id);
    if (el('clr-enabled')) el('clr-enabled').checked = c.enabled === true;
    const list = document.getElementById('clr-colors-list');
    if (list) {
        list.innerHTML = '';
        (c.availableColors || []).forEach(col => addColorItem(col.name, col.hex));
    }
}

function addColor() { addColorItem('لون', '#5865F2'); }

function addColorItem(name = '', hex = '#5865F2') {
    const list = document.getElementById('clr-colors-list');
    if (!list) return;
    const item = document.createElement('div');
    item.className = 'color-item';
    item.innerHTML = `<input type="color" value="${hex}" class="clr-hex-picker">
        <input type="text" value="${name}" placeholder="اسم اللون" class="clr-name">
        <button class="btn-remove" onclick="this.parentElement.remove()">حذف</button>`;
    list.appendChild(item);
}

async function saveColors() {
    const colors = [];
    document.querySelectorAll('.color-item').forEach(item => {
        const name = item.querySelector('.clr-name').value;
        const hex = item.querySelector('.clr-hex-picker').value;
        if (name) colors.push({ name, hex });
    });
    await saveSettings({ general_settings: { colors: {
        enabled: document.getElementById('clr-enabled').checked,
        availableColors: colors,
    }}});
}

// === 🏆 المستويات ===
function loadLevels() {
    const l = allSettings.general_settings?.levels || {};
    const el = (id) => document.getElementById(id);
    if (el('lvl-enabled')) el('lvl-enabled').checked = l.enabled !== false;
    if (el('lvl-xp')) el('lvl-xp').value = l.xpPerMessage || 10;
    if (el('lvl-multiplier')) el('lvl-multiplier').value = l.xpMultiplier || 1;
    if (el('lvl-msg')) el('lvl-msg').value = l.levelUpMessage || '';
}

async function saveLevels() {
    await saveSettings({ general_settings: { levels: {
        enabled: document.getElementById('lvl-enabled').checked,
        xpPerMessage: parseInt(document.getElementById('lvl-xp').value) || 10,
        xpMultiplier: parseFloat(document.getElementById('lvl-multiplier').value) || 1,
        levelUpMessage: document.getElementById('lvl-msg').value,
        levelUpChannel: document.getElementById('lvl-channel').value,
    }}});
}

// === 📜 القواعد ===
function loadRules() {
    const r = allSettings.general_settings?.rules || {};
    const el = (id) => document.getElementById(id);
    if (el('rul-enabled')) el('rul-enabled').checked = r.enabled === true;
    if (el('rul-content')) el('rul-content').value = r.content || '';
}

async function saveRules() {
    await saveSettings({ general_settings: { rules: {
        enabled: document.getElementById('rul-enabled').checked,
        channel: document.getElementById('rul-channel').value,
        content: document.getElementById('rul-content').value,
    }}});
}

function previewRules() {
    const content = document.getElementById('rul-content').value;
    alert('معاينة القواعد:\n\n' + content);
}

// === Sub Section Toggle ===
function toggleSubSection(id) {
    const el = document.getElementById(id);
    if (el) el.style.display = el.style.display === 'none' ? 'block' : 'none';
}

// === API ===
async function saveSettings(data) {
    try {
        const res = await fetch('/api/settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        const result = await res.json();
        if (result.success) {
            allSettings = result.settings || { ...allSettings, ...data };
            alert('✅ تم حفظ الإعدادات');
        } else {
            alert('❌ خطأ في حفظ الإعدادات');
        }
    } catch (err) { alert('❌ خطأ في الاتصال'); }
}

async function loadStats() {
    try {
        const res = await fetch('/api/stats');
        const stats = await res.json();
        const mc = document.getElementById('member-count');
        const msgc = document.getElementById('message-count');
        const wc = document.getElementById('warn-count');
        const lc = document.getElementById('logs-count');
        if (mc) mc.textContent = stats.members || '0';
        if (msgc) msgc.textContent = stats.messages || '0';
        if (wc) wc.textContent = stats.warnings || '0';
        if (lc) lc.textContent = stats.logsCount || '0';
    } catch (err) { console.error('Error loading stats:', err); }
}

async function loadLogsView(type = 'all') {
    const container = document.getElementById('logs-container');
    if (!container) return;
    container.innerHTML = '<p class="loading">جاري تحميل السجلات...</p>';
    try {
        const res = await fetch(`/api/logs?type=${type}`);
        const logs = await res.json();
        if (logs.length === 0) { container.innerHTML = '<p class="loading">لا توجد سجلات</p>'; return; }
        container.innerHTML = logs.map(log => `
            <div class="log-entry">
                <span class="log-time">${new Date(log.timestamp).toLocaleString('ar-SA')}</span>
                <span class="log-type ${log.type}">${getTypeLabel(log.type)}</span>
                <span>${log.user}</span>
                <span>${log.details}</span>
                ${log.moderator ? `<span>بواسطة: ${log.moderator}</span>` : ''}
            </div>
        `).join('');
    } catch (err) { container.innerHTML = '<p class="loading">❌ خطأ</p>'; }
}

function getTypeLabel(type) {
    const labels = { 'ban':'🔨 حظر','kick':'👢 طرد','warn':'⚠️ تحذير','timeout':'⏱️ توقيت',
        'join':'🚪 دخول','leave':'🚪 خروج','automod-badword':'🤖 كلمة محظورة',
        'automod-link':'🤖 رابط محظور','ticket-open':'🎟️ فتح تذكرة',
        'ticket-close':'🎟️ إغلاق تذكرة','setup':'⚙️ إعداد' };
    return labels[type] || type;
}

// === 🤖 إضافات البوت ===
function loadBots() {
    const b = allSettings.general_settings?.bots || {};
    const el = (id) => document.getElementById(id);
    if (el('bots-enabled')) el('bots-enabled').checked = b.enabled === true;
    if (el('bots-title')) el('bots-title').value = b.title || '';
    if (el('bots-desc')) el('bots-desc').value = b.description || '';
    loadBotsList();
}

async function loadBotsList() {
    try {
        const res = await fetch('/api/bots');
        const bots = await res.json();
        const list = document.getElementById('bots-list');
        if (!list) return;
        list.innerHTML = '';
        const botArray = Object.values(bots);
        if (botArray.length === 0) {
            list.innerHTML = '<p class="empty-state">لا توجد بوتات مضافة</p>';
            return;
        }
        botArray.forEach(bot => {
            const card = document.createElement('div');
            card.className = 'bot-card';
            card.innerHTML = `
                <h4>🤖 ${bot.name}</h4>
                <p>${bot.description || 'بدون وصف'}</p>
                <span class="bot-status ${bot.status}">${getStatusText(bot.status)}</span>
                <p style="font-size:0.8em;opacity:0.5">👤 ${bot.addedBy} | 📅 ${new Date(bot.addedAt).toLocaleDateString('ar-SA')}</p>
                <div class="bot-actions">
                    <a href="${bot.invite}" target="_blank" class="btn btn-small" style="background:#5865F2;color:#fff;text-decoration:none">🔗 رابط الدعوة</a>
                    <button class="btn-approve" onclick="updateBotStatus('${bot.botId}', 'approved')">✅ قبول</button>
                    <button class="btn-reject" onclick="updateBotStatus('${bot.botId}', 'rejected')">❌ رفض</button>
                    <button class="btn-delete" onclick="deleteBot('${bot.botId}')">🗑️ حذف</button>
                </div>
            `;
            list.appendChild(card);
        });
    } catch (err) { console.error('Error loading bots:', err); }
}

function getStatusText(status) {
    const statuses = { 'pending': '⏳ قيد المراجعة', 'approved': '✅ مقبول', 'rejected': '❌ مرفوض' };
    return statuses[status] || status;
}

async function updateBotStatus(botId, status) {
    try {
        await fetch(`/api/bots/${botId}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status }),
        });
        loadBotsList();
    } catch (err) { alert('❌ خطأ في تحديث الحالة'); }
}

async function deleteBot(botId) {
    if (!confirm('هل أنت متأكد من حذف هذا البوت؟')) return;
    try {
        await fetch(`/api/bots/${botId}`, { method: 'DELETE' });
        loadBotsList();
    } catch (err) { alert('❌ خطأ في حذف البوت'); }
}

function addBotEntry() {
    const name = prompt('اسم البوت:');
    if (!name) return;
    const invite = prompt('رابط دعوة البوت:');
    if (!invite) return;
    const description = prompt('وصف البوت (اختياري):') || '';
    saveBotEntry(name, invite, description);
}

async function saveBotEntry(name, invite, description) {
    try {
        await fetch('/api/bots', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, invite, description }),
        });
        loadBotsList();
    } catch (err) { alert('❌ خطأ في إضافة البوت'); }
}

async function saveBots() {
    await saveSettings({ general_settings: { bots: {
        enabled: document.getElementById('bots-enabled').checked,
        channel: document.getElementById('bots-channel').value,
        title: document.getElementById('bots-title').value,
        description: document.getElementById('bots-desc').value,
    }}});
}
