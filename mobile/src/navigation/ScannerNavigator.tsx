import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ScannerScreen from '../screens/scanner/ScannerScreen';
import ScanConfirmScreen from '../screens/scanner/ScanConfirmScreen';
import { ScannerStackParamList } from './types';

// Re-export so existing imports don't break
export type { ScannerStackParamList };

const Stack = createNativeStackNavigator<ScannerStackParamList>();

const ScannerNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_bottom' }}>
    <Stack.Screen name="Scanner" component={ScannerScreen} />
    <Stack.Screen name="ScanConfirm" component={ScanConfirmScreen} />
  </Stack.Navigator>
);

export default ScannerNavigator;
