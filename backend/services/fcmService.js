const { admin } = require('../config/firebase');

/**
 * Send a push notification via Firebase Cloud Messaging
 * @param {string} fcmToken - The recipient device's FCM token
 * @param {object} payload - { title, body, data }
 */
const sendNotification = async (fcmToken, { title, body, data = {} }) => {
  const message = {
    token: fcmToken,
    notification: { title, body },
    data: Object.fromEntries(
      Object.entries(data).map(([k, v]) => [k, String(v)])
    ),
    android: {
      priority: 'high',
      notification: {
        sound: 'default',
        channelId: 'medicine_reminders',
        icon: 'ic_notification',
      },
    },
  };

  try {
    const response = await admin.messaging().send(message);
    return { success: true, messageId: response };
  } catch (error) {
    console.error('FCM send error:', error.code, error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Send notifications to multiple tokens (batch)
 */
const sendMulticast = async (tokens, { title, body, data = {} }) => {
  if (!tokens || tokens.length === 0) return;

  const message = {
    tokens,
    notification: { title, body },
    data: Object.fromEntries(
      Object.entries(data).map(([k, v]) => [k, String(v)])
    ),
    android: { priority: 'high' },
  };

  try {
    const response = await admin.messaging().sendEachForMulticast(message);
    return response;
  } catch (error) {
    console.error('FCM multicast error:', error.message);
    return null;
  }
};

module.exports = { sendNotification, sendMulticast };
