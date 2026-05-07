import api from './api';

export interface Medicine {
  _id: string;
  name: string;
  dosage: string;
  form: string;
  frequency: string;
  times: string[];
  startDate: string;
  endDate?: string;
  notes: string;
  isActive: boolean;
  nextReminderAt: string;
  adherenceRate?: number | null;
  fromOcr: boolean;
  adherenceLog: Array<{
    date: string;
    status: 'taken' | 'skipped' | 'missed';
    takenAt?: string;
  }>;
}

export interface AddMedicinePayload {
  name: string;
  dosage?: string;
  form?: string;
  frequency: string;
  times: string[];
  startDate?: string;
  endDate?: string;
  notes?: string;
  fromOcr?: boolean;
}

// Get all medicines
export const getMedicines = async (): Promise<Medicine[]> => {
  const { data } = await api.get('/medicines');
  return data.medicines;
};

// Get single medicine
export const getMedicineById = async (id: string): Promise<Medicine> => {
  const { data } = await api.get(`/medicines/${id}`);
  return data.medicine;
};

// Add medicine
export const addMedicine = async (payload: AddMedicinePayload): Promise<Medicine> => {
  const { data } = await api.post('/medicines', payload);
  return data.medicine;
};

// Update medicine
export const updateMedicine = async (id: string, updates: Partial<AddMedicinePayload>): Promise<Medicine> => {
  const { data } = await api.put(`/medicines/${id}`, updates);
  return data.medicine;
};

// Mark as taken or skipped
export const markMedicineTaken = async (
  id: string,
  status: 'taken' | 'skipped',
  nextReminderAt?: string
): Promise<{ nextReminderAt: string; adherenceRate: number }> => {
  const { data } = await api.patch(`/medicines/${id}/taken`, { status, nextReminderAt });
  return data;
};

// Delete medicine
export const deleteMedicine = async (id: string): Promise<void> => {
  await api.delete(`/medicines/${id}`);
};

// Get adherence history
export const getAdherenceHistory = async () => {
  const { data } = await api.get('/medicines/history');
  return data.history;
};
