import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ASYNC_KEYS } from '../utils/constants';
import api from './api';

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_FIT_SCOPES = [
  'https://www.googleapis.com/auth/fitness.activity.read',
  'https://www.googleapis.com/auth/fitness.body.read',
  'https://www.googleapis.com/auth/fitness.heart_rate.read',
];

const DISCOVERY = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
  revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
};

export interface FitnessData {
  steps: number;
  caloriesBurned: number;
  activeMinutes: number;
  heartRate?: number;
  distance?: number; // in km
  date: string;
}

const FIT_TOKEN_KEY = '@wb_fit_access_token';
const FIT_EXPIRY_KEY = '@wb_fit_token_expiry';

// ── Token helpers ─────────────────────────────────────────────────────────────
export const saveFitToken = async (token: string, expiresIn: number) => {
  const expiry = Date.now() + expiresIn * 1000;
  await AsyncStorage.setItem(FIT_TOKEN_KEY, token);
  await AsyncStorage.setItem(FIT_EXPIRY_KEY, expiry.toString());
};

export const getFitToken = async (): Promise<string | null> => {
  const token = await AsyncStorage.getItem(FIT_TOKEN_KEY);
  const expiry = await AsyncStorage.getItem(FIT_EXPIRY_KEY);
  if (!token || !expiry) return null;
  if (Date.now() > parseInt(expiry)) {
    await AsyncStorage.multiRemove([FIT_TOKEN_KEY, FIT_EXPIRY_KEY]);
    return null;
  }
  return token;
};

export const disconnectGoogleFit = async () => {
  await AsyncStorage.multiRemove([FIT_TOKEN_KEY, FIT_EXPIRY_KEY]);
};

export const isGoogleFitConnected = async (): Promise<boolean> => {
  const token = await getFitToken();
  return token !== null;
};

// ── Fitness REST API ──────────────────────────────────────────────────────────
const fitApiRequest = async (endpoint: string, body: object): Promise<any> => {
  const token = await getFitToken();
  if (!token) throw new Error('Google Fit not connected. Please reconnect.');

  const response = await fetch(
    `https://www.googleapis.com/fitness/v1/users/me/${endpoint}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    }
  );

  if (!response.ok) {
    if (response.status === 401) {
      await AsyncStorage.multiRemove([FIT_TOKEN_KEY, FIT_EXPIRY_KEY]);
      throw new Error('Google Fit token expired. Please reconnect.');
    }
    throw new Error(`Google Fit API error: ${response.status}`);
  }
  return response.json();
};

const toNanos = (date: Date) => date.getTime() * 1_000_000;

// ── Fetch today's fitness data ────────────────────────────────────────────────
export const fetchTodayFitnessData = async (): Promise<FitnessData> => {
  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);

  const timeRange = {
    startTimeNanos: toNanos(startOfDay).toString(),
    endTimeNanos: toNanos(now).toString(),
  };

  const body = {
    aggregateBy: [
      { dataTypeName: 'com.google.step_count.delta', dataSourceId: 'derived:com.google.step_count.delta:com.google.android.gms:estimated_steps' },
      { dataTypeName: 'com.google.calories.expended' },
      { dataTypeName: 'com.google.active_minutes' },
      { dataTypeName: 'com.google.heart_rate.bpm' },
      { dataTypeName: 'com.google.distance.delta' },
    ],
    bucketByTime: { durationMillis: 86400000 }, // 1 day
    startTimeMillis: startOfDay.getTime().toString(),
    endTimeMillis: now.getTime().toString(),
  };

  const data = await fitApiRequest('dataset:aggregate', body);

  let steps = 0, caloriesBurned = 0, activeMinutes = 0;
  let heartRate: number | undefined, distance: number | undefined;

  for (const bucket of data.bucket || []) {
    for (const dataset of bucket.dataset || []) {
      const type = dataset.dataSourceId || '';
      for (const point of dataset.point || []) {
        const value = point.value?.[0];
        if (!value) continue;

        if (type.includes('step_count')) steps += value.intVal || 0;
        else if (type.includes('calories')) caloriesBurned += Math.round(value.fpVal || 0);
        else if (type.includes('active_minutes')) activeMinutes += value.intVal || 0;
        else if (type.includes('heart_rate')) heartRate = Math.round(value.fpVal || 0);
        else if (type.includes('distance')) distance = Math.round((value.fpVal || 0) / 10) / 100;
      }
    }
  }

  return {
    steps,
    caloriesBurned,
    activeMinutes,
    heartRate,
    distance,
    date: new Date().toISOString().split('T')[0],
  };
};

// ── Sync fit data to backend ──────────────────────────────────────────────────
export const syncFitDataToBackend = async (fitData: FitnessData): Promise<void> => {
  await api.post('/health/sync-fit', fitData);
};
