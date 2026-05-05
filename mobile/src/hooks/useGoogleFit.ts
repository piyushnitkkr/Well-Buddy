import { useState, useEffect, useCallback } from 'react';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import {
  saveFitToken,
  isGoogleFitConnected,
  fetchTodayFitnessData,
  syncFitDataToBackend,
  disconnectGoogleFit,
  FitnessData,
} from '../services/googleFitService';

WebBrowser.maybeCompleteAuthSession();

// ── Discovery document for Google OAuth ──────────────────────────────────────
const DISCOVERY: AuthSession.DiscoveryDocument = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
  revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
};

const SCOPES = [
  'profile',
  'email',
  'https://www.googleapis.com/auth/fitness.activity.read',
  'https://www.googleapis.com/auth/fitness.body.read',
  'https://www.googleapis.com/auth/fitness.heart_rate.read',
];

// ── Web Application OAuth Client ID ──────────────────────────────────────────
const WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '';

// ── Redirect URI ──────────────────────────────────────────────────────────────
// Google Cloud Console (Web App client) only accepts https:// URIs.
// The Expo auth proxy IS https — add this exact URL to Google Cloud Console:
//   https://auth.expo.io/@anonymous/wellbuddy
//
// If you log into Expo CLI (`npx expo login`), replace @anonymous with your username.
const REDIRECT_URI = 'https://auth.expo.io/@anonymous/wellbuddy';

export const useGoogleFit = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [fitData, setFitData] = useState<FitnessData | null>(null);
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      responseType: AuthSession.ResponseType.Token,
      clientId: WEB_CLIENT_ID,
      scopes: SCOPES,
      redirectUri: REDIRECT_URI,
      extraParams: {
        access_type: 'online',
        prompt: 'consent',
        include_granted_scopes: 'true',
      },
    },
    DISCOVERY
  );

  // ── Check existing connection on mount ──────────────────────────────────
  useEffect(() => {
    (async () => {
      const connected = await isGoogleFitConnected();
      setIsConnected(connected);
      if (connected) await loadFitData();
    })();
  }, []);

  // ── Handle OAuth callback ─────────────────────────────────────────────────
  useEffect(() => {
    if (!response) return;

    if (response.type === 'success') {
      const token: string | undefined =
        (response.params as Record<string, string>)?.access_token ??
        (response.authentication as any)?.accessToken;

      const expiresIn: number =
        parseInt((response.params as Record<string, string>)?.expires_in || '3600', 10);

      if (token) {
        handleTokenReceived(token, expiresIn);
      } else {
        setError('Authorized but no token returned. Check client type is "Web Application".');
        setConnecting(false);
      }
    } else if (response.type === 'error') {
      const desc = (response as any).error?.description || 'Authorization was denied.';
      setError(`Google Fit: ${desc}`);
      setConnecting(false);
    } else {
      setConnecting(false); // dismiss or cancel
    }
  }, [response]);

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
      await promptAsync({ showInRecents: true });
    } catch (err: any) {
      setError(err.message);
      setConnecting(false);
    }
  }, [promptAsync]);

  const disconnect = useCallback(async () => {
    await disconnectGoogleFit();
    setIsConnected(false);
    setFitData(null);
  }, []);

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

  return {
    isConnected,
    fitData,
    loading,
    connecting,
    error,
    redirectUri: REDIRECT_URI,
    connect,
    disconnect,
    refresh: loadFitData,
  };
};
