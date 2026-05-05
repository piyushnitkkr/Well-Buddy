const mongoose = require('mongoose');

const MedicineSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Medicine name is required'],
      trim: true,
    },
    dosage: {
      type: String,
      trim: true,
      default: '',
    },
    form: {
      type: String,
      enum: ['tablet', 'capsule', 'syrup', 'injection', 'drops', 'other'],
      default: 'tablet',
    },
    frequency: {
      type: String,
      enum: ['once_daily', 'twice_daily', 'thrice_daily', 'weekly', 'as_needed'],
      required: [true, 'Frequency is required'],
    },
    times: {
      type: [String], // ["08:00", "20:00"]
      required: true,
      validate: {
        validator: (v) => v.length > 0,
        message: 'At least one reminder time is required',
      },
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    endDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      default: '',
    },
    fromOcr: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    nextReminderAt: {
      type: Date,
      index: true,
    },
    adherenceLog: [
      {
        date: { type: Date, required: true },
        scheduledTime: { type: String },
        status: {
          type: String,
          enum: ['taken', 'skipped', 'missed'],
          required: true,
        },
        takenAt: { type: Date },
      },
    ],
  },
  { timestamps: true }
);

// ── Virtual: adherence rate (last 30 days) ────────────────────────────────────
MedicineSchema.virtual('adherenceRate').get(function () {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recent = this.adherenceLog.filter((l) => l.date >= thirtyDaysAgo);
  if (recent.length === 0) return null;
  const taken = recent.filter((l) => l.status === 'taken').length;
  return Math.round((taken / recent.length) * 100);
});

MedicineSchema.set('toJSON', { virtuals: true });
MedicineSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Medicine', MedicineSchema);
