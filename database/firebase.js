const admin = require('firebase-admin');
const dotenv = require('dotenv');

dotenv.config();

let db;

try {
    if (!admin.apps.length) {
        admin.initializeApp({
            credential: admin.credential.cert({
                projectId: process.env.FIREBASE_PROJECT_ID,
                clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
            }),
        });
    }
    db = admin.firestore();
    console.log('✅ Firebase connected successfully');
} catch (error) {
    console.error('❌ Firebase connection error:', error.message);
    console.log('⚠️ Running without Firebase - some features may not work');
}

module.exports = db;
