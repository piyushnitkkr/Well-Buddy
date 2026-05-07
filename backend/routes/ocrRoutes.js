const express = require('express');
const router = express.Router();
const { saveOcrRecord, getOcrHistory, deleteOcrRecord, refineOcr } = require('../controllers/ocrController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/refine', refineOcr);        // POST /api/v1/ocr/refine
router.post('/save', saveOcrRecord);       // POST /api/v1/ocr/save
router.get('/history', getOcrHistory);    // GET  /api/v1/ocr/history
router.delete('/:id', deleteOcrRecord);   // DEL  /api/v1/ocr/:id

module.exports = router;
