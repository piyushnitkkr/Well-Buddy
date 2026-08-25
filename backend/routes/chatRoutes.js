const express = require('express');
const router = express.Router();
const { sendMessage, getSessions, getSession, deleteSession, getRecentChat } = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/message', sendMessage);                    // POST  /api/v1/chat/message
router.get('/recent', getRecentChat);                    // GET   /api/v1/chat/recent
router.get('/sessions', getSessions);                    // GET   /api/v1/chat/sessions
router.get('/session/:sessionId', getSession);           // GET   /api/v1/chat/session/:id
router.delete('/session/:sessionId', deleteSession);     // DEL   /api/v1/chat/session/:id

module.exports = router;
