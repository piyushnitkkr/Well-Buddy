import axios from 'axios';
import { API_BASE_URL, ASYNC_KEYS } from '../utils/constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Create Axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Request Interceptor: Attach Firebase JWT ────────────────────────────────
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem(ASYNC_KEYS.USER_TOKEN);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.warn('Could not attach auth token:', error);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor: Handle 401 globally ───────────────────────────────
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { response } = error;

    if (response?.status === 401) {
      // Token expired — clear local storage
      await AsyncStorage.multiRemove([ASYNC_KEYS.USER_TOKEN, ASYNC_KEYS.USER_DATA]);
      // Auth context will detect user is null and redirect
    }

    const message =
      response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';

    return Promise.reject(new Error(message));
  }
);

export default api;
