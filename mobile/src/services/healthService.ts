import api from './api';

export interface HealthLog {
  sleepHours?: number;
  waterIntakeLiters?: number;
  moodScore?: number;
  stressLevel?: number;
  steps?: number;
  activeMinutes?: number;
  caloriesBurned?: number;
}

export interface HealthPredictions {
  stressRisk?: 'low' | 'medium' | 'high';
  stressScore?: number;
  activityRisk?: 'sedentary' | 'light' | 'active' | 'overactive';
  hydrationRisk?: 'low' | 'medium' | 'high';
  recommendations?: string[];
}

export interface HealthRecord extends HealthLog {
  _id: string;
  date: string;
  predictions?: HealthPredictions;
  createdAt: string;
}

export const logHealthData = async (data: HealthLog): Promise<HealthRecord> => {
  const { data: res } = await api.post('/health/log', data);
  return res.record;
};

export const getTodayHealth = async (): Promise<HealthRecord | null> => {
  const { data } = await api.get('/health/today');
  return data.record;
};

export const getWeeklyHealth = async (): Promise<HealthRecord[]> => {
  const { data } = await api.get('/health/weekly');
  return data.records;
};

export const getHealthHistory = async (days = 30): Promise<HealthRecord[]> => {
  const { data } = await api.get(`/health/history?days=${days}`);
  return data.records;
};
