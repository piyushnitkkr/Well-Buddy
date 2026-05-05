const express = require('express');
const router = express.Router();
const {
  addMedicine,
  getMedicines,
  getMedicineById,
  updateMedicine,
  markMedicineTaken,
  deleteMedicine,
  getAdherenceHistory,
} = require('../controllers/medicineController');
const { protect } = require('../middleware/authMiddleware');

// All routes are protected
router.use(protect);

router.route('/')
  .get(getMedicines)       // GET  /api/v1/medicines
  .post(addMedicine);      // POST /api/v1/medicines

router.get('/history', getAdherenceHistory); // GET /api/v1/medicines/history

router.route('/:id')
  .get(getMedicineById)    // GET    /api/v1/medicines/:id
  .put(updateMedicine)     // PUT    /api/v1/medicines/:id
  .delete(deleteMedicine); // DELETE /api/v1/medicines/:id

router.patch('/:id/taken', markMedicineTaken); // PATCH /api/v1/medicines/:id/taken

module.exports = router;
