import { useState, useEffect, useCallback } from 'react';
import {
  getMedicines,
  addMedicine,
  markMedicineTaken,
  deleteMedicine,
  updateMedicine,
  Medicine,
  AddMedicinePayload,
} from '../services/medicineService';
import { scheduleLocalNotification } from '../services/notificationService';
import { offlineCache, CACHE_KEYS } from '../utils/offlineCache';

const useMedicines = () => {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchMedicines = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const data = await getMedicines();
      setMedicines(data);
      // Cache for offline use (10 min TTL)
      await offlineCache.set(CACHE_KEYS.MEDICINES, data, 600);
    } catch (err: any) {
      // Serve stale cache on network failure
      const cached = await offlineCache.get<Medicine[]>(CACHE_KEYS.MEDICINES);
      if (cached) {
        setMedicines(cached);
      } else {
        setError(err.message || 'Could not load medicines.');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchMedicines();
    
    // Background polling every 10 seconds
    const interval = setInterval(() => {
      fetchMedicines(true);
    }, 10000);
    
    return () => clearInterval(interval);
  }, [fetchMedicines]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchMedicines(true);
  };

  const add = async (payload: AddMedicinePayload) => {
    const newMed = await addMedicine(payload);
    
    // Schedule local notifications for each time today/tomorrow
    if (newMed.times && newMed.times.length > 0) {
      newMed.times.forEach(async (timeStr, i) => {
        const [hours, minutes] = timeStr.split(':').map(Number);
        const now = new Date();
        const trigger = new Date();
        trigger.setHours(hours, minutes, 0, 0);
        if (trigger.getTime() <= now.getTime()) {
          trigger.setDate(trigger.getDate() + 1); // next day
        }
        await scheduleLocalNotification(
          `Time for ${newMed.name} 💊`,
          `Dosage: ${newMed.dosage || 'As prescribed'}`,
          trigger,
          { screen: 'MedicineDetail', medicineId: newMed._id }
        );
      });
    }

    setMedicines((prev) => {
      const updated = [newMed, ...prev];
      offlineCache.set(CACHE_KEYS.MEDICINES, updated, 600);
      return updated;
    });
    return newMed;
  };

  const update = async (id: string, payload: Partial<AddMedicinePayload>) => {
    const updatedMed = await updateMedicine(id, payload);
    
    // Update notifications if times changed
    if (updatedMed.times && updatedMed.times.length > 0) {
      updatedMed.times.forEach(async (timeStr, i) => {
        const [hours, minutes] = timeStr.split(':').map(Number);
        const now = new Date();
        const trigger = new Date();
        trigger.setHours(hours, minutes, 0, 0);
        if (trigger.getTime() <= now.getTime()) {
          trigger.setDate(trigger.getDate() + 1);
        }
        await scheduleLocalNotification(
          `Time for ${updatedMed.name} 💊`,
          `Dosage: ${updatedMed.dosage || 'As prescribed'}`,
          trigger,
          { screen: 'MedicineDetail', medicineId: updatedMed._id }
        );
      });
    }

    setMedicines((prev) => {
      const updated = prev.map((m) => (m._id === id ? updatedMed : m));
      offlineCache.set(CACHE_KEYS.MEDICINES, updated, 600);
      return updated;
    });
    return updatedMed;
  };

  const markTaken = async (id: string, status: 'taken' | 'skipped', nextReminderAt?: string) => {
    await markMedicineTaken(id, status, nextReminderAt);
    setMedicines((prev) =>
      prev.map((m) =>
        m._id === id
          ? { 
              ...m, 
              nextReminderAt: nextReminderAt || m.nextReminderAt,
              adherenceLog: [...m.adherenceLog, { date: new Date().toISOString(), status }] 
            }
          : m
      )
    );
  };

  const remove = async (id: string) => {
    await deleteMedicine(id);
    setMedicines((prev) => {
      const updated = prev.filter((m) => m._id !== id);
      offlineCache.set(CACHE_KEYS.MEDICINES, updated, 600);
      return updated;
    });
  };

  // Medicines due in the next 30 minutes
  const upcomingMedicines = medicines.filter((m) => {
    if (!m.nextReminderAt) return false;
    const diff = new Date(m.nextReminderAt).getTime() - Date.now();
    return diff >= 0 && diff <= 30 * 60 * 1000;
  });

  return {
    medicines,
    loading,
    error,
    refreshing,
    upcomingMedicines,
    onRefresh,
    add,
    update,
    markTaken,
    remove,
    refetch: () => fetchMedicines(true),
  };
};

export default useMedicines;
