const express = require('express');
const router = express.Router();
const { updateFcmToken, updateProfile } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

// PATCH /api/v1/users/fcm-token
router.patch('/fcm-token', protect, updateFcmToken);

// PUT /api/v1/users/profile
router.put('/profile', protect, updateProfile);

module.exports = router;
