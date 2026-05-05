import { useState, useEffect, useCallback } from 'react';
import {
  HealthRecord,
  getTodayHealth,
  getWeeklyHealth,
  logHealthData,
  HealthLog,
} from '../services/healthService';
import { offlineCache, CACHE_KEYS } from '../utils/offlineCache';

export const useHealthData = () => {
  const [todayRecord, setTodayRecord] = useState<HealthRecord | null>(null);
  const [weeklyData, setWeeklyData] = useState<HealthRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [logging, setLogging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [today, weekly] = await Promise.all([getTodayHealth(), getWeeklyHealth()]);
      setTodayRecord(today);
      setWeeklyData(weekly);
      // Cache for offline
      if (today) await offlineCache.set(CACHE_KEYS.TODAY_HEALTH, today, 300);
      if (weekly.length) await offlineCache.set(CACHE_KEYS.WEEKLY_HEALTH, weekly, 600);
    } catch (err: any) {
      // Serve stale cache on network failure
      const [cachedToday, cachedWeekly] = await Promise.all([
        offlineCache.get<HealthRecord>(CACHE_KEYS.TODAY_HEALTH),
        offlineCache.get<HealthRecord[]>(CACHE_KEYS.WEEKLY_HEALTH),
      ]);
      if (cachedToday || cachedWeekly) {
        setTodayRecord(cachedToday);
        setWeeklyData(cachedWeekly || []);
      } else {
        setError(err.message || 'Failed to load health data');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submitLog = useCallback(async (data: HealthLog) => {
    setLogging(true);
    try {
      const updated = await logHealthData(data);
      setTodayRecord(updated);
      await offlineCache.set(CACHE_KEYS.TODAY_HEALTH, updated, 300);
      const weekly = await getWeeklyHealth();
      setWeeklyData(weekly);
      await offlineCache.set(CACHE_KEYS.WEEKLY_HEALTH, weekly, 600);
      return updated;
    } finally {
      setLogging(false);
    }
  }, []);

  // Pre-computed chart data
  const chartLabels = weeklyData.map((r) => {
    const d = new Date(r.date);
    return d.toLocaleDateString('en-IN', { weekday: 'short' }).slice(0, 3);
  });

  const sleepData  = weeklyData.map((r) => r.sleepHours ?? 0);
  const moodData   = weeklyData.map((r) => r.moodScore ?? 0);
  const stepsData  = weeklyData.map((r) => (r.steps ?? 0) / 1000);
  const waterData  = weeklyData.map((r) => r.waterIntakeLiters ?? 0);

  return {
    todayRecord,
    weeklyData,
    loading,
    logging,
    error,
    refresh: load,
    submitLog,
    chartLabels,
    sleepData,
    moodData,
    stepsData,
    waterData,
  };
};
