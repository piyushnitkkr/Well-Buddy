const express = require('express');
const router = express.Router();
const { logHealthData, getTodayHealth, getWeeklyHealth, getHealthHistory, syncFitData } = require('../controllers/healthController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/log', logHealthData);
router.post('/sync-fit', syncFitData);      // POST /api/v1/health/sync-fit
router.get('/today', getTodayHealth);
router.get('/weekly', getWeeklyHealth);
router.get('/history', getHealthHistory);

module.exports = router;
