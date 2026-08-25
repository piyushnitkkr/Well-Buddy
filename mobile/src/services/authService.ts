import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  GoogleAuthProvider,
  signInWithCredential,
  User,
  onAuthStateChanged,
} from 'firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { auth } from './firebaseConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { ASYNC_KEYS } from '../utils/constants';
import api from './api';


// ── Register ────────────────────────────────────────────────────────────────
export const registerWithEmail = async (
  name: string,
  email: string,
  password: string,
  profileData?: { age?: number; gender?: string; height?: number; weight?: number }
) => {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const user = credential.user;

  await updateProfile(user, { displayName: name });

  const token = await user.getIdToken();
  await AsyncStorage.setItem(ASYNC_KEYS.USER_TOKEN, token);

  await api.post('/auth/register', {
    name,
    email: user.email,
    uid: user.uid,
    ...profileData,
  });

  return user;
};

// ── Login ────────────────────────────────────────────────────────────────────
export const loginWithEmail = async (email: string, password: string) => {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const user = credential.user;

  const token = await user.getIdToken(true);
  await AsyncStorage.setItem(ASYNC_KEYS.USER_TOKEN, token);

  return user;
};

// ── Google Sign-In ────────────────────────────────────────────────────────────
export const signInWithGoogle = async (idToken: string) => {
  const googleCredential = GoogleAuthProvider.credential(idToken);
  const result = await signInWithCredential(auth, googleCredential);
  const user = result.user;

  const token = await user.getIdToken(true);
  await AsyncStorage.setItem(ASYNC_KEYS.USER_TOKEN, token);

  // Register or log in on backend
  await api.post('/auth/register', {
    name: user.displayName || 'User',
    email: user.email,
    uid: user.uid,
    photoURL: user.photoURL,
  });

  return user;
};

// ── Logout ────────────────────────────────────────────────────────────────────────────────────
export const logout = async () => {
  // 1. Clear FCM token from backend so server stops sending push notifications
  try {
    await api.delete('/users/fcm-token');
  } catch (error) {
    // Don't block logout if this fails (e.g. no network)
    console.warn('Could not clear FCM token from server:', error);
  }

  // 2. Cancel ALL locally scheduled notifications on this device
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.warn('Could not cancel local notifications:', error);
  }

  // 3. Sign out from Firebase + Google
  await signOut(auth);
  try {
    await GoogleSignin.signOut();
  } catch (error) {
    // Ignore if not signed in with Google
  }

  // 4. Clear local storage
  await AsyncStorage.multiRemove([ASYNC_KEYS.USER_TOKEN, ASYNC_KEYS.USER_DATA]);
};


// ── Token Refresh ─────────────────────────────────────────────────────────────
export const refreshToken = async (user: User) => {
  const token = await user.getIdToken(true);
  await AsyncStorage.setItem(ASYNC_KEYS.USER_TOKEN, token);
  return token;
};

// ── Get Backend User ──────────────────────────────────────────────────────────
export const getBackendUser = async () => {
  const { data } = await api.get('/auth/me');
  return data.user;
};

// ── Auth State Observer ───────────────────────────────────────────────────────
export const subscribeToAuthChanges = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, callback);
};
