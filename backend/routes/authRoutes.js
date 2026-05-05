const express = require('express');
const router = express.Router();
const { registerUser, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// POST /api/v1/auth/register
router.post('/register', protect, registerUser);

// GET /api/v1/auth/me
router.get('/me', protect, getMe);

module.exports = router;
