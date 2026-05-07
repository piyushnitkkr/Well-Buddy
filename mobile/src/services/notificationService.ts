import React from 'react';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import api from './api';

/**
 * Request notification permissions and register the device's
 * Expo push token with the backend.
 */
export const registerForPushNotifications = async (): Promise<string | null> => {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.warn('Push notification permission not granted.');
    return null;
  }

  // Get Expo push token
  const tokenData = await Notifications.getExpoPushTokenAsync();
  const token = tokenData.data;

  // Send token to backend
  try {
    await api.patch('/users/fcm-token', { fcmToken: token });
    console.log('✅ FCM token registered:', token);
  } catch (err) {
    console.warn('Failed to register FCM token with backend:', err);
  }

  // Android: create notification channel
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('medicine_reminders', {
      name: 'Medicine Reminders',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#6366f1',
      sound: 'default',
    });
  }

  return token;
};

/**
 * Set up a listener for notification taps → deep-link to correct screen.
 */
export const setupNotificationListener = (
  navigationRef: React.RefObject<any>
): Notifications.Subscription => {
  return Notifications.addNotificationResponseReceivedListener((response) => {
    const data = response.notification.request.content.data as {
      screen?: string;
      medicineId?: string;
    };

    if (data?.screen === 'MedicineDetail' && data?.medicineId) {
      navigationRef.current?.navigate('Medicines', {
        screen: 'MedicineDetail',
        params: { medicineId: data.medicineId },
      });
    }
  });
};

/**
 * Schedule a local fallback notification (for offline use).
 */
export const scheduleLocalNotification = async (
  title: string,
  body: string,
  triggerDate: Date,
  data: Record<string, string> = {}
): Promise<void> => {
  await Notifications.scheduleNotificationAsync({
    content: { 
      title, 
      body, 
      data, 
      sound: true, 
      ...(Platform.OS === 'android' ? { channelId: 'medicine_reminders' } : {}),
    } as any,
    trigger: { date: triggerDate },
  });
};
