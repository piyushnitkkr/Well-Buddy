const axios = require('axios');
const HealthData = require('../models/HealthData');
const User = require('../models/User');

const ML_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

const getUserMongoId = async (uid) => {
  const user = await User.findOne({ uid }).select('_id');
  if (!user) throw Object.assign(new Error('User not found.'), { statusCode: 404 });
  return user._id;
};

const todayStart = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

/**
 * @route  POST /api/v1/health/log
 * @desc   Log today's health data + call ML for predictions
 */
const logHealthData = async (req, res, next) => {
  try {
    const mongoUserId = await getUserMongoId(req.user.uid);
    const { sleepHours, waterIntakeLiters, moodScore, stressLevel, steps, activeMinutes, caloriesBurned } = req.body;

    // Call ML service for predictions
    let predictions = {};
    try {
      const mlResponse = await axios.post(`${ML_URL}/predict`, {
        sleep_hours: sleepHours,
        water_intake: waterIntakeLiters,
        mood_score: moodScore,
        stress_level: stressLevel,
        steps,
        active_minutes: activeMinutes,
      }, { timeout: 15000 });

      const d = mlResponse.data;
      predictions = {
        stressRisk: d.stressRisk,
        stressScore: d.stressScore,
        activityRisk: d.activityRisk,
        hydrationRisk: d.hydrationRisk,
        recommendations: d.recommendations || [],
      };
    } catch (mlErr) {
      console.warn('[HealthController] ML service unavailable:', mlErr.message);
    }

    // Upsert — one record per day per user
    const record = await HealthData.findOneAndUpdate(
      { userId: mongoUserId, date: todayStart() },
      {
        $set: {
          userId: mongoUserId,
          date: todayStart(),
          sleepHours,
          waterIntakeLiters,
          moodScore,
          stressLevel,
          steps,
          activeMinutes,
          caloriesBurned,
          predictions,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({ success: true, record });
  } catch (error) {
    next(error);
  }
};

/**
 * @route  GET /api/v1/health/today
 * @desc   Get today's health log
 */
const getTodayHealth = async (req, res, next) => {
  try {
    const mongoUserId = await getUserMongoId(req.user.uid);

    const record = await HealthData.findOne({ userId: mongoUserId, date: todayStart() });

    res.status(200).json({ success: true, record: record || null });
  } catch (error) {
    next(error);
  }
};

/**
 * @route  GET /api/v1/health/weekly
 * @desc   Get last 7 days of health data for trend charts
 */
const getWeeklyHealth = async (req, res, next) => {
  try {
    const mongoUserId = await getUserMongoId(req.user.uid);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const records = await HealthData.find({
      userId: mongoUserId,
      date: { $gte: sevenDaysAgo },
    }).sort({ date: 1 });

    res.status(200).json({ success: true, records });
  } catch (error) {
    next(error);
  }
};

/**
 * @route  GET /api/v1/health/history
 * @desc   Get last 30 days of health data
 */
const getHealthHistory = async (req, res, next) => {
  try {
    const mongoUserId = await getUserMongoId(req.user.uid);
    const { days = 30 } = req.query;

    const since = new Date();
    since.setDate(since.getDate() - Number(days));
    since.setHours(0, 0, 0, 0);

    const records = await HealthData.find({
      userId: mongoUserId,
      date: { $gte: since },
    }).sort({ date: -1 });

    res.status(200).json({ success: true, records });
  } catch (error) {
    next(error);
  }
};

/**
 * @route  POST /api/v1/health/sync-fit
 * @desc   Merge Google Fit data into today's health record + re-run predictions
 */
const syncFitData = async (req, res, next) => {
  try {
    const mongoUserId = await getUserMongoId(req.user.uid);
    const { steps, caloriesBurned, activeMinutes, heartRate, distance } = req.body;

    // Get today's existing record to merge with
    const existing = await HealthData.findOne({ userId: mongoUserId, date: todayStart() });

    // Re-run predictions with merged data
    let predictions = existing?.predictions || {};
    try {
      const mlResponse = await axios.post(`${ML_URL}/predict`, {
        sleep_hours: existing?.sleepHours || 7,
        water_intake: existing?.waterIntakeLiters || 2,
        mood_score: existing?.moodScore || 5,
        stress_level: existing?.stressLevel || 5,
        steps: steps || existing?.steps || 0,
        active_minutes: activeMinutes || existing?.activeMinutes || 0,
      }, { timeout: 15000 });
      const d = mlResponse.data;
      predictions = {
        stressRisk: d.stressRisk,
        stressScore: d.stressScore,
        activityRisk: d.activityRisk,
        hydrationRisk: d.hydrationRisk,
        recommendations: d.recommendations || [],
      };
    } catch (mlErr) {
      console.warn('[HealthController] ML unavailable for fit sync:', mlErr.message);
    }

    const record = await HealthData.findOneAndUpdate(
      { userId: mongoUserId, date: todayStart() },
      {
        $set: {
          userId: mongoUserId,
          date: todayStart(),
          ...(steps != null && { steps }),
          ...(caloriesBurned != null && { caloriesBurned }),
          ...(activeMinutes != null && { activeMinutes }),
          predictions,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({ success: true, record });
  } catch (error) {
    next(error);
  }
};

module.exports = { logHealthData, getTodayHealth, getWeeklyHealth, getHealthHistory, syncFitData };

