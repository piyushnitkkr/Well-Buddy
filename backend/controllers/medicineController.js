const Medicine = require('../models/Medicine');
const User = require('../models/User');

// ── Helper: calculate next reminder time ──────────────────────────────────────
const calculateNextReminder = (times, frequency) => {
  const now = new Date();
  
  // Create candidates for today
  const candidates = times.map(time => {
    const [hours, minutes] = time.split(':').map(Number);
    const d = new Date(now);
    d.setHours(hours, minutes, 0, 0);
    return d;
  }).sort((a, b) => a - b);

  // Find the first future one today
  for (const candidate of candidates) {
    if (candidate > now) return candidate;
  }

  // No more today → jump to tomorrow (or +7 days for weekly)
  const nextOccurrence = new Date(candidates[0]);
  if (frequency === 'weekly') {
    nextOccurrence.setDate(nextOccurrence.getDate() + 7);
  } else {
    nextOccurrence.setDate(nextOccurrence.getDate() + 1);
  }
  return nextOccurrence;
};

// ── Helper: get MongoDB _id from Firebase uid ─────────────────────────────────
const getUserMongoId = async (uid) => {
  const user = await User.findOne({ uid }).select('_id');
  if (!user) throw Object.assign(new Error('User not found. Register first.'), { statusCode: 404 });
  return user._id;
};

/**
 * @route   POST /api/v1/medicines
 * @desc    Add a new medicine
 */
const addMedicine = async (req, res, next) => {
  try {
    const mongoUserId = await getUserMongoId(req.user.uid);
    const { name, dosage, form, frequency, times, startDate, endDate, notes, fromOcr, nextReminderAt: clientNextReminder } = req.body;

    const nextReminderAt = clientNextReminder ? new Date(clientNextReminder) : calculateNextReminder(times, frequency);

    const medicine = await Medicine.create({
      userId: mongoUserId,
      name,
      dosage,
      form,
      frequency,
      times,
      startDate: startDate || new Date(),
      endDate: endDate || null,
      notes,
      fromOcr: fromOcr || false,
      nextReminderAt,
    });

    res.status(201).json({
      success: true,
      message: 'Medicine added successfully.',
      medicine,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/v1/medicines
 * @desc    Get all active medicines for the user
 */
const getMedicines = async (req, res, next) => {
  try {
    const mongoUserId = await getUserMongoId(req.user.uid);
    const { active } = req.query;

    const filter = { userId: mongoUserId };
    if (active !== 'false') filter.isActive = true;

    const medicines = await Medicine.find(filter).sort({ nextReminderAt: 1 });

    res.status(200).json({
      success: true,
      count: medicines.length,
      medicines,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/v1/medicines/:id
 * @desc    Get a single medicine by ID
 */
const getMedicineById = async (req, res, next) => {
  try {
    const mongoUserId = await getUserMongoId(req.user.uid);
    const medicine = await Medicine.findOne({ _id: req.params.id, userId: mongoUserId });

    if (!medicine) {
      return res.status(404).json({ success: false, message: 'Medicine not found.' });
    }

    res.status(200).json({ success: true, medicine });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/v1/medicines/:id
 * @desc    Update a medicine
 */
const updateMedicine = async (req, res, next) => {
  try {
    const mongoUserId = await getUserMongoId(req.user.uid);
    const { times, frequency, nextReminderAt: clientNextReminder } = req.body;

    const updates = { ...req.body };
    if (clientNextReminder) {
      updates.nextReminderAt = new Date(clientNextReminder);
    } else if (times && frequency) {
      updates.nextReminderAt = calculateNextReminder(times, frequency);
    }

    const medicine = await Medicine.findOneAndUpdate(
      { _id: req.params.id, userId: mongoUserId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!medicine) {
      return res.status(404).json({ success: false, message: 'Medicine not found.' });
    }

    res.status(200).json({ success: true, message: 'Medicine updated.', medicine });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/v1/medicines/:id/taken
 * @desc    Mark medicine as taken or skipped
 */
const markMedicineTaken = async (req, res, next) => {
  try {
    const mongoUserId = await getUserMongoId(req.user.uid);
    const { status, nextReminderAt: clientNextReminder } = req.body; // 'taken' | 'skipped'

    if (!['taken', 'skipped'].includes(status)) {
      return res.status(400).json({ success: false, message: "Status must be 'taken' or 'skipped'." });
    }

    const medicine = await Medicine.findOne({ _id: req.params.id, userId: mongoUserId });
    if (!medicine) {
      return res.status(404).json({ success: false, message: 'Medicine not found.' });
    }

    // Log the action
    medicine.adherenceLog.push({
      date: new Date(),
      scheduledTime: medicine.times[0],
      status,
      takenAt: status === 'taken' ? new Date() : undefined,
    });

    // Advance to next reminder
    medicine.nextReminderAt = clientNextReminder ? new Date(clientNextReminder) : calculateNextReminder(medicine.times, medicine.frequency);
    await medicine.save();

    res.status(200).json({
      success: true,
      message: `Marked as ${status}.`,
      nextReminderAt: medicine.nextReminderAt,
      adherenceRate: medicine.adherenceRate,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/v1/medicines/:id
 * @desc    Soft-delete (deactivate) a medicine
 */
const deleteMedicine = async (req, res, next) => {
  try {
    const mongoUserId = await getUserMongoId(req.user.uid);

    const medicine = await Medicine.findOneAndDelete(
      { _id: req.params.id, userId: mongoUserId }
    );

    if (!medicine) {
      return res.status(404).json({ success: false, message: 'Medicine not found.' });
    }

    res.status(200).json({ success: true, message: 'Medicine permanently deleted.' });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/v1/medicines/history
 * @desc    Get adherence history summary
 */
const getAdherenceHistory = async (req, res, next) => {
  try {
    const mongoUserId = await getUserMongoId(req.user.uid);
    const medicines = await Medicine.find({ userId: mongoUserId });

    const history = medicines.map((m) => ({
      _id: m._id,
      name: m.name,
      dosage: m.dosage,
      adherenceRate: m.adherenceRate,
      totalDoses: m.adherenceLog.length,
      takenCount: m.adherenceLog.filter((l) => l.status === 'taken').length,
      missedCount: m.adherenceLog.filter((l) => l.status === 'missed').length,
      skippedCount: m.adherenceLog.filter((l) => l.status === 'skipped').length,
    }));

    res.status(200).json({ success: true, history });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addMedicine,
  getMedicines,
  getMedicineById,
  updateMedicine,
  markMedicineTaken,
  deleteMedicine,
  getAdherenceHistory,
};
