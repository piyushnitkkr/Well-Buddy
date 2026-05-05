const mongoose = require('mongoose');

const HealthDataSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: Date,
      required: true,
    },
    // Daily inputs
    sleepHours: { type: Number, min: 0, max: 24, default: null },
    waterIntakeLiters: { type: Number, min: 0, max: 10, default: null },
    moodScore: { type: Number, min: 1, max: 10, default: null },
    stressLevel: { type: Number, min: 1, max: 10, default: null },
    steps: { type: Number, min: 0, max: 100000, default: null },
    activeMinutes: { type: Number, min: 0, max: 1440, default: null },
    caloriesBurned: { type: Number, default: null },

    // ML predictions (stored after FastAPI call)
    predictions: {
      stressRisk: { type: String, enum: ['low', 'medium', 'high'], default: null },
      stressScore: { type: Number, default: null },
      activityRisk: { type: String, enum: ['sedentary', 'light', 'active', 'overactive'], default: null },
      hydrationRisk: { type: String, enum: ['low', 'medium', 'high'], default: null },
      recommendations: [{ type: String }],
    },
  },
  {
    timestamps: true,
  }
);

// Ensure one record per user per day
HealthDataSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('HealthData', HealthDataSchema);
