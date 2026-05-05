const { admin } = require('../config/firebase');

/**
 * Firebase JWT Auth Middleware
 * Verifies the Bearer token from Firebase Auth and attaches user info to req.user
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
    }

    const token = authHeader.split(' ')[1];
    const decodedToken = await admin.auth().verifyIdToken(token);

    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      name: decodedToken.name || null,
    };

    next();
  } catch (error) {
    console.error('Auth middleware error:', error.code);

    if (error.code === 'auth/id-token-expired') {
      return res.status(401).json({ success: false, message: 'Token expired. Please sign in again.' });
    }
    if (error.code === 'auth/argument-error') {
      return res.status(401).json({ success: false, message: 'Invalid token format.' });
    }

    return res.status(401).json({ success: false, message: 'Authentication failed.' });
  }
};

module.exports = { protect };
