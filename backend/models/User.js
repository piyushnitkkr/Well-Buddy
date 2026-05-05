const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: true,
      unique: true, // Firebase UID
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    age: {
      type: Number,
      min: 1,
      max: 120,
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer_not_to_say'],
    },
    height: Number, // cm
    weight: Number, // kg
    fcmToken: {
      type: String,
      default: null,
    },
    googleFitToken: {
      accessToken: String,
      refreshToken: String,
      expiresAt: Date,
    },
    preferences: {
      reminderSound: { type: Boolean, default: true },
      darkMode: { type: Boolean, default: false },
      language: { type: String, default: 'en' },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Virtual: BMI
UserSchema.virtual('bmi').get(function () {
  if (this.height && this.weight) {
    const heightM = this.height / 100;
    return (this.weight / (heightM * heightM)).toFixed(1);
  }
  return null;
});

UserSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('User', UserSchema);
