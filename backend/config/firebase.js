const admin = require('firebase-admin');

let initialized = false;

const initFirebase = () => {
  if (initialized) return;

  try {
    let credential;

    if (process.env.FIREBASE_ADMIN_KEY_BASE64) {
      // ── Production: base64-encoded full service account JSON ─────────────
      // Set on Railway: FIREBASE_ADMIN_KEY_BASE64=$(base64 -w0 firebase-admin-key.json)
      const json = Buffer.from(process.env.FIREBASE_ADMIN_KEY_BASE64, 'base64').toString('utf8');
      credential = admin.credential.cert(JSON.parse(json));
    } else {
      // ── Local dev: individual env vars from .env ──────────────────────────
      credential = admin.credential.cert({
        projectId:   process.env.FIREBASE_PROJECT_ID,
        privateKey:  process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      });
    }

    admin.initializeApp({ credential });
    console.log('🔥 Firebase Admin SDK initialized');
    initialized = true;
  } catch (error) {
    console.error('❌ Firebase Admin initialization failed:', error.message);
    process.exit(1);
  }
};

module.exports = { initFirebase, admin };
