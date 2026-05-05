// App-wide constants
export const APP_NAME = 'WellBuddy';
export const APP_VERSION = '1.0.0';

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:5000/api/v1';
export const ML_SERVICE_URL = process.env.EXPO_PUBLIC_ML_SERVICE_URL || 'http://localhost:8000';

export const ASYNC_KEYS = {
  USER_TOKEN: '@wb_user_token',
  USER_DATA: '@wb_user_data',
  ONBOARDED: '@wb_onboarded',
  FCM_TOKEN: '@wb_fcm_token',
};

export const FREQUENCY_OPTIONS = [
  { label: 'Once Daily', value: 'once_daily' },
  { label: 'Twice Daily', value: 'twice_daily' },
  { label: 'Thrice Daily', value: 'thrice_daily' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'As Needed', value: 'as_needed' },
];

export const MEDICINE_FORMS = [
  { label: 'Tablet', value: 'tablet', icon: '💊' },
  { label: 'Capsule', value: 'capsule', icon: '💉' },
  { label: 'Syrup', value: 'syrup', icon: '🧴' },
  { label: 'Drops', value: 'drops', icon: '💧' },
  { label: 'Other', value: 'other', icon: '🏥' },
];

export const MOOD_LABELS: Record<number, string> = {
  1: '😭 Terrible', 2: '😢 Very Bad', 3: '😔 Bad',
  4: '😕 Low', 5: '😐 Okay', 6: '🙂 Fine',
  7: '😊 Good', 8: '😄 Great', 9: '🥳 Excellent', 10: '🤩 Amazing',
};

export const RISK_COLORS: Record<string, string> = {
  low: '#22c55e',
  medium: '#f59e0b',
  high: '#ef4444',
  active: '#22c55e',
  light: '#3b82f6',
  sedentary: '#f59e0b',
  overactive: '#c084fc',
};
