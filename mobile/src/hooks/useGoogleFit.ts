import { useState, useEffect, useCallback } from 'react';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import {
  saveFitToken,
  isGoogleFitConnected,
  fetchTodayFitnessData,
  syncFitDataToBackend,
  disconnectGoogleFit,
  FitnessData,
} from '../services/googleFitService';

const SCOPES = [
  'profile',
  'email',
  'https://www.googleapis.com/auth/fitness.activity.read',
  'https://www.googleapis.com/auth/fitness.body.read',
  'https://www.googleapis.com/auth/fitness.heart_rate.read',
];

export const useGoogleFit = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [fitData, setFitData] = useState<FitnessData | null>(null);
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);



  const loadFitData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTodayFitnessData();
      setFitData(data);
      syncFitDataToBackend(data).catch(() => {});
    } catch (err: any) {
      setError(err.message);
      if (err.message?.includes('expired') || err.message?.includes('reconnect')) {
        setIsConnected(false);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Check existing connection on mount ──────────────────────────────────
  useEffect(() => {
    let interval: NodeJS.Timeout;
    (async () => {
      const connected = await isGoogleFitConnected();
      setIsConnected(connected);
      if (connected) {
        await loadFitData();
        // Background polling every 10 seconds
        interval = setInterval(() => {
          loadFitData();
        }, 10000);
      }
    })();
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [loadFitData]);



  const handleTokenReceived = useCallback(async (token: string, expiresIn: number) => {
    try {
      await saveFitToken(token, expiresIn);
      setIsConnected(true);
      await loadFitData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setConnecting(false);
    }
  }, []);

  const connect = useCallback(async () => {
    setError(null);
    setConnecting(true);
    try {
      await GoogleSignin.hasPlayServices();
      const scopesResponse = await GoogleSignin.addScopes({ scopes: SCOPES });
      if (scopesResponse) {
        const tokens = await GoogleSignin.getTokens();
        if (tokens.accessToken) {
          await handleTokenReceived(tokens.accessToken, 3600);
        } else {
          setError('Google Fit: No access token returned.');
          setConnecting(false);
        }
      } else {
        setError('Google Fit: Authorization cancelled or denied.');
        setConnecting(false);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to connect to Google Fit');
      setConnecting(false);
    }
  }, [handleTokenReceived]);

  const disconnect = useCallback(async () => {
    await disconnectGoogleFit();
    setIsConnected(false);
    setFitData(null);
  }, []);

  return {
    isConnected,
    fitData,
    loading,
    connecting,
    error,
    redirectUri: '',
    connect,
    disconnect,
    refresh: loadFitData,
  };
};
