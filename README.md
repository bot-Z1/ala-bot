# 🤖 علا - بوت دسكورد شامل

بوت دسكورد عربي شامل مع لوحة تحكم ويب لإدارة السيرفر.

## ✨ الميزات

### 🔨 الإشراف
- حظر (`/ban`)
- طرد (`/kick`)
- تحذير (`/warn`)
- توقيت (`/timeout`)

### 🎟️ التذاكر
- فتح تذكرة (`/ticket open`)
- إغلاق تذكرة (`/ticket close`)
- إضافة/إزالة مستخدمين

### 🏆 المستويات
- نظام نقاط خبرة
- عرض المستوى (`/rank`)

### 🤖 المشرف الآلي
- حظر الكلمات البذيئة تلقائياً
- حظر الروابط تلقائياً
- مكافحة السبام

### 👋 الترحيب
- رسالة ترحيب تلقائية للأعضاء الجدد
- رتبة تلقائية

### 📜 القواعد
- عرض قواعد السيرفر

### ⏱️ السجلات
- تتبع كل الأنشطة
- سجلات الإشراف
- سجلات الدخول/الخروج
- سجلات المشرف الآلي

## 📋 المتطلبات

- Node.js v18+
- حساب Discord Developer
- مشروع Firebase

## 🚀 التثبيت

### 1. تحميل المشروع
```bash
cd ala-bot
npm install
```

### 2. إعداد Discord Bot
1. اذهب إلى https://discord.com/developers
2. أنشئ تطبيق جديد
3. اذهب إلى "Bot" وأنسخ الـ Token
4. اذهب إلى "OAuth2" وأضف Redirect URI: `http://localhost:3000/auth/discord/callback`
5. انسخ Client ID و Client Secret

### 3. إعداد Firebase
1. اذهب إلى https://console.firebase.google.com
2. أنشئ مشروع جديد
3. فعل Firestore Database
4. اذهب إلى Project Settings → Service Accounts
5. أنشئ مفتاح جديد وانسخ البيانات

### 4. إعداد المتغيرات البيئية
```bash
cp .env.example .env
```

عدل ملف `.env`:
```env
BOT_TOKEN=your_discord_bot_token
CLIENT_ID=your_discord_client_id
CLIENT_SECRET=your_discord_client_secret
OAUTH2_REDIRECT_URI=http://localhost:3000/auth/discord/callback
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_CLIENT_EMAIL=your_firebase_client_email
FIREBASE_PRIVATE_KEY=your_firebase_private_key
SESSION_SECRET=random_secret_here
ADMIN_DISCORD_ID=your_discord_user_id
```

### 5. تشغيل البوت
```bash
npm start
```

### 6. تشغيل الموقع
```bash
npm run website
```

## 📂 هيكل المشروع

```
ala-bot/
├── bot/
│   ├── index.js              # البوت الرئيسي
│   ├── config.js             # الإعدادات
│   ├── commands/             # الأوامر
│   │   ├── moderation/       # أوامر الإشراف
│   │   ├── tickets/          # أوامر التذاكر
│   │   ├── levels/           # أوامر المستويات
│   │   ├── setup/            # أوامر الإعداد
│   │   └── admin/            # أوامر الأدمن
│   ├── events/               # الأحداث
│   └── utils/                # أدوات مساعدة
├── website/
│   ├── server.js             # Backend
│   ├── views/                # قوالب EJS
│   └── public/               # ملفات عامة
│       ├── css/
│       └── js/
├── database/
│   └── firebase.js           # إعداد Firebase
├── .env.example
└── package.json
```

## 🎮 الأوامر

| الأمر | الوصف | الصلاحية |
|-------|-------|----------|
| `/ban @user [سبب]` | حظر مستخدم | مشرف+ |
| `/kick @user [سبب]` | طرد مستخدم | مشرف+ |
| `/warn @user [سبب]` | تحذير مستخدم | مشرف+ |
| `/timeout @user [مدة]` | توقيت مستخدم | مشرف+ |
| `/ticket open` | فتح تذكرة | الكل |
| `/ticket close` | إغلاق تذكرة | مشرف+ |
| `/rank` | عرض مستواك | الكل |
| `/setup welcome` | إعداد الترحيب | أدمن |
| `/setup rules` | إعداد القواعد | أدمن |
| `/settings` | عرض الإعدادات | أدمن |

## 🌐 لوحة التحكم

افتح المتصفح على: `http://localhost:3000`

سجل دخول عبر Discord للوصول إلى لوحة التحكم.

## 📝 الترخيص

MIT
