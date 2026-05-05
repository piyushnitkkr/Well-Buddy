const express = require('express');
const router = express.Router();
const { saveOcrRecord, getOcrHistory, deleteOcrRecord } = require('../controllers/ocrController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/save', saveOcrRecord);       // POST /api/v1/ocr/save
router.get('/history', getOcrHistory);    // GET  /api/v1/ocr/history
router.delete('/:id', deleteOcrRecord);   // DEL  /api/v1/ocr/:id

module.exports = router;
