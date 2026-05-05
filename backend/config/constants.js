// Backend app-wide constants

module.exports = {
  // Pagination
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,

  // Tokens
  JWT_EXPIRES_IN: '7d',

  // Medicine
  MEDICINE_FREQUENCIES: ['once_daily', 'twice_daily', 'thrice_daily', 'weekly', 'as_needed'],
  MEDICINE_FORMS: ['tablet', 'capsule', 'syrup', 'injection', 'drops', 'other'],

  // Health data limits
  MAX_WATER_INTAKE_L: 10,
  MAX_SLEEP_HOURS: 24,
  MAX_STEPS: 100000,

  // Notification channels
  FCM_CHANNEL_MEDICINE: 'medicine_reminders',
  FCM_CHANNEL_HEALTH: 'health_tips',

  // Cron expressions
  CRON_EVERY_MINUTE: '* * * * *',
  CRON_DAILY_9AM: '0 9 * * *',
};
