const express = require('express');
const router = express.Router();
const { updateFcmToken, clearFcmToken, updateProfile } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

// PATCH /api/v1/users/fcm-token  — register token on login
router.patch('/fcm-token', protect, updateFcmToken);

// DELETE /api/v1/users/fcm-token — clear token on logout
router.delete('/fcm-token', protect, clearFcmToken);

// PUT /api/v1/users/profile
router.put('/profile', protect, updateProfile);

module.exports = router;
