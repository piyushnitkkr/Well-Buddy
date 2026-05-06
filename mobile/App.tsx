import React, { useEffect, useRef } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  Outfit_500Medium,
  Outfit_700Bold,
} from '@expo-google-fonts/outfit';
import * as Notifications from 'expo-notifications';
import { NavigationContainerRef } from '@react-navigation/native';
import { AuthProvider } from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import Loader from './src/components/common/Loader';
import {
  registerForPushNotifications,
  setupNotificationListener,
} from './src/services/notificationService';

// ── Notification handler (foreground display) ──────────────────────────────
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function App() {
  const navigationRef = useRef<NavigationContainerRef<any> | null>(null);

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Outfit_500Medium,
    Outfit_700Bold,
  });

  useEffect(() => {
    // Register device for push notifications and send token to backend
    registerForPushNotifications();

    // Handle notification taps → deep-link to correct screen
    const subscription = setupNotificationListener(navigationRef);

    return () => {
      subscription?.remove();
    };
  }, []);

  if (!fontsLoaded) {
    return <Loader fullScreen message="Loading WellBuddy..." />;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor="transparent" translucent />
      <AuthProvider>
        <AppNavigator navigationRef={navigationRef} />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
