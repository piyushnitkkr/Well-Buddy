const mongoose = require('mongoose');

const ChatLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sessionId: {
      type: String,
      required: true,
      index: true,
    },
    messages: [
      {
        role: { type: String, enum: ['user', 'bot'], required: true },
        text: { type: String, required: true },
        sentiment: { type: String, default: null },
        sentimentScore: { type: Number, default: null },
        mood: { type: String, default: null },
        suggestProfessional: { type: Boolean, default: false },
        timestamp: { type: Date, default: Date.now },
      },
    ],
    // Aggregated mood from session (for health dashboard integration)
    sessionMood: { type: String, default: null },
    sessionSentimentAvg: { type: Number, default: null },
    messageCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Automatically expire and remove chat sessions 24 hours after last update
ChatLogSchema.index({ updatedAt: 1 }, { expireAfterSeconds: 86400 });

module.exports = mongoose.model('ChatLog', ChatLogSchema);
