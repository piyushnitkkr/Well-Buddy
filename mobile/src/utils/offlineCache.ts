import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Offline cache utility — wraps AsyncStorage with TTL-based invalidation.
 * Used to cache API responses so the app works gracefully without network.
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number; // seconds
}

const PREFIX = '@wb_cache_';

export const offlineCache = {
  /**
   * Save data to cache with a TTL (default 5 mins)
   */
  set: async <T>(key: string, data: T, ttlSeconds = 300): Promise<void> => {
    try {
      const entry: CacheEntry<T> = {
        data,
        timestamp: Date.now(),
        ttl: ttlSeconds,
      };
      await AsyncStorage.setItem(PREFIX + key, JSON.stringify(entry));
    } catch {}
  },

  /**
   * Get cached data. Returns null if expired or not found.
   */
  get: async <T>(key: string): Promise<T | null> => {
    try {
      const raw = await AsyncStorage.getItem(PREFIX + key);
      if (!raw) return null;

      const entry: CacheEntry<T> = JSON.parse(raw);
      const ageSeconds = (Date.now() - entry.timestamp) / 1000;

      if (ageSeconds > entry.ttl) {
        await AsyncStorage.removeItem(PREFIX + key);
        return null;
      }
      return entry.data;
    } catch {
      return null;
    }
  },

  /**
   * Clear a specific cache key
   */
  clear: async (key: string): Promise<void> => {
    try { await AsyncStorage.removeItem(PREFIX + key); } catch {}
  },

  /**
   * Clear all WellBuddy cache keys
   */
  clearAll: async (): Promise<void> => {
    try {
      const allKeys = await AsyncStorage.getAllKeys();
      const cacheKeys = allKeys.filter(k => k.startsWith(PREFIX));
      await AsyncStorage.multiRemove(cacheKeys);
    } catch {}
  },
};

// ── Cache key constants ───────────────────────────────────────────────────────
export const CACHE_KEYS = {
  MEDICINES: 'medicines',
  TODAY_HEALTH: 'health_today',
  WEEKLY_HEALTH: 'health_weekly',
  CHAT_SESSIONS: 'chat_sessions',
};
