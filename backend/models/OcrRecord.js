const mongoose = require('mongoose');

const OcrRecordSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    rawText: {
      type: String,
      required: true,
    },
    parsedMedicines: [
      {
        name: String,
        dosage: String,
        frequency: String,
        duration: String,
        form: String,
        saved: { type: Boolean, default: false },
      },
    ],
    imageUri: { type: String, default: '' },
    source: {
      type: String,
      enum: ['camera', 'gallery'],
      default: 'camera',
    },
    confidence: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('OcrRecord', OcrRecordSchema);
