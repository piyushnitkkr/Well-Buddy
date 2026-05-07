const OcrRecord = require('../models/OcrRecord');
const User = require('../models/User');

const getUserMongoId = async (uid) => {
  const user = await User.findOne({ uid }).select('_id');
  if (!user) throw Object.assign(new Error('User not found.'), { statusCode: 404 });
  return user._id;
};

/**
 * @route  POST /api/v1/ocr/save
 * @desc   Save an OCR scan record to history
 */
const saveOcrRecord = async (req, res, next) => {
  try {
    const mongoUserId = await getUserMongoId(req.user.uid);
    const { rawText, parsedMedicines, source, confidence } = req.body;

    const record = await OcrRecord.create({
      userId: mongoUserId,
      rawText,
      parsedMedicines,
      source: source || 'camera',
      confidence: confidence || 0,
    });

    res.status(201).json({ success: true, record });
  } catch (error) {
    next(error);
  }
};

/**
 * @route  GET /api/v1/ocr/history
 * @desc   Get OCR history for a user (last 20 scans)
 */
const getOcrHistory = async (req, res, next) => {
  try {
    const mongoUserId = await getUserMongoId(req.user.uid);

    const records = await OcrRecord.find({ userId: mongoUserId })
      .sort({ createdAt: -1 })
      .limit(20)
      .select('-rawText'); // exclude large text field from list

    res.status(200).json({ success: true, count: records.length, records });
  } catch (error) {
    next(error);
  }
};

/**
 * @route  DELETE /api/v1/ocr/:id
 * @desc   Delete an OCR record
 */
const deleteOcrRecord = async (req, res, next) => {
  try {
    const mongoUserId = await getUserMongoId(req.user.uid);

    await OcrRecord.findOneAndDelete({ _id: req.params.id, userId: mongoUserId });

    res.status(200).json({ success: true, message: 'Record deleted.' });
  } catch (error) {
    next(error);
  }
};

const axios = require('axios');

/**
 * @route  POST /api/v1/ocr/refine
 * @desc   Refine OCR raw text using Gemini ML service
 */
const refineOcr = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ success: false, message: 'Text is required.' });
    }

    const ML_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';
    const response = await axios.post(`${ML_URL}/ocr/refine`, { text });

    res.status(200).json(response.data);
  } catch (error) {
    console.error('OCR Refinement Proxy Error:', error.message);
    res.status(200).json({ medicines: [] }); // Fallback to empty instead of 500
  }
};

module.exports = { saveOcrRecord, getOcrHistory, deleteOcrRecord, refineOcr };
