const cron = require('node-cron');
const Medicine = require('../models/Medicine');
const User = require('../models/User');
const fcmService = require('../services/fcmService');

// ── Helper: calculate next reminder after current ──────────────────────────────
const calculateNextReminder = (times, frequency) => {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const sorted = [...times].sort();

  for (const time of sorted) {
    const candidate = new Date(`${today}T${time}:00`);
    if (candidate > now) return candidate;
  }

  const daysAhead = frequency === 'weekly' ? 7 : 1;
  const nextDay = new Date(now);
  nextDay.setDate(nextDay.getDate() + daysAhead);
  const nextDate = nextDay.toISOString().split('T')[0];
  return new Date(`${nextDate}T${sorted[0]}:00`);
};

// ── Cron Job: runs every minute ────────────────────────────────────────────────
cron.schedule('* * * * *', async () => {
  try {
    const now = new Date();

    // Find all active medicines whose reminder time has passed
    const dueMedicines = await Medicine.find({
      isActive: true,
      nextReminderAt: { $lte: now },
    }).populate('userId', 'fcmToken name');

    if (dueMedicines.length === 0) return;

    console.log(`[ReminderJob] 💊 ${dueMedicines.length} reminder(s) due`);

    for (const medicine of dueMedicines) {
      const user = medicine.userId;

      // Guard: skip if no FCM token
      if (!user?.fcmToken) {
        console.warn(`[ReminderJob] No FCM token for user ${user?._id}`);
        // Still advance the reminder so we don't get stuck
        medicine.nextReminderAt = calculateNextReminder(medicine.times, medicine.frequency);
        await medicine.save();
        continue;
      }

      // Send push notification
      const result = await fcmService.sendNotification(user.fcmToken, {
        title: '💊 Medicine Reminder',
        body: `Time to take ${medicine.name}${medicine.dosage ? ` ${medicine.dosage}` : ''}`,
        data: {
          medicineId: medicine._id.toString(),
          medicineName: medicine.name,
          screen: 'MedicineDetail',
        },
      });

      if (result.success) {
        console.log(`[ReminderJob] ✅ Sent to ${user.name} — ${medicine.name}`);
      } else {
        console.warn(`[ReminderJob] ⚠️ FCM failed — ${result.error}`);
      }

      // Log as "missed" if not marked before reminder fires
      medicine.adherenceLog.push({
        date: now,
        scheduledTime: medicine.times[0],
        status: 'missed',
      });

      // Advance reminder to next scheduled time
      medicine.nextReminderAt = calculateNextReminder(medicine.times, medicine.frequency);
      await medicine.save();
    }
  } catch (error) {
    console.error('[ReminderJob] ❌ Error:', error.message);
  }
});

console.log('⏰ Medicine reminder cron job started (runs every minute)');
