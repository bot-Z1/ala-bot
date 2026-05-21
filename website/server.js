require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Z1';

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: process.env.SESSION_SECRET || 'ala-bot-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 7 * 24 * 60 * 60 * 1000 },
}));

function requireAuth(req, res, next) {
    if (req.session.authenticated) return next();
    res.redirect('/login');
}

app.get('/', (req, res) => res.render('index'));
app.get('/login', (req, res) => res.render('login', { error: null }));

app.post('/login', (req, res) => {
    if (req.body.password === ADMIN_PASSWORD) {
        req.session.authenticated = true;
        return res.redirect('/dashboard');
    }
    res.render('login', { error: 'كلمة المرور غلط!' });
});

app.get('/dashboard', requireAuth, (req, res) => res.render('dashboard'));
app.get('/logout', (req, res) => { req.session.destroy(); res.redirect('/'); });

const { getLogs, getSettings, saveSettings, getUsers, getBots, saveBot, updateBotStatus, deleteBot } = require('../bot/utils/dataManager');

app.get('/api/logs', requireAuth, (req, res) => {
    const logs = getLogs();
    const type = req.query.type;
    if (type && type !== 'all') {
        const filtered = logs.filter(log => {
            if (type === 'moderation') return ['ban','kick','warn','timeout','unban','unwarn','untimeout'].includes(log.type);
            if (type === 'joinleave') return ['join','leave'].includes(log.type);
            if (type === 'automod') return log.type.startsWith('automod');
            return true;
        });
        return res.json(filtered);
    }
    res.json(logs);
});

app.get('/api/stats', requireAuth, (req, res) => {
    const logs = getLogs();
    const users = getUsers();
    res.json({
        members: Object.keys(users).length,
        messages: Object.values(users).reduce((s, u) => s + (u.messages || 0), 0),
        tickets: 0,
        warnings: Object.values(users).reduce((s, u) => s + (u.warnings || 0), 0),
        logsCount: logs.length,
    });
});

app.get('/api/settings', requireAuth, (req, res) => res.json(getSettings()));

app.post('/api/settings', requireAuth, (req, res) => {
    const settings = saveSettings(req.body);
    res.json({ success: true, settings });
});

// Bots API
app.get('/api/bots', requireAuth, (req, res) => res.json(getBots()));

app.post('/api/bots', requireAuth, (req, res) => {
    const { name, invite, description } = req.body;
    const botId = `bot-${Date.now()}`;
    const bot = saveBot(botId, {
        name, invite, description,
        addedBy: 'Admin',
        addedAt: new Date().toISOString(),
        status: 'pending',
    });
    res.json({ success: true, bot });
});

app.put('/api/bots/:id/status', requireAuth, (req, res) => {
    const bot = updateBotStatus(req.params.id, req.body.status);
    res.json({ success: !!bot, bot });
});

app.delete('/api/bots/:id', requireAuth, (req, res) => {
    deleteBot(req.params.id);
    res.json({ success: true });
});

app.listen(PORT, () => {
    console.log(`🌐 Website running on http://localhost:${PORT}`);
});
