import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DashboardScreen from '../screens/dashboard/DashboardScreen';
import HealthLogScreen from '../screens/dashboard/HealthLogScreen';

export type DashboardStackParamList = {
  Dashboard: undefined;
  HealthLog: undefined;
};

const Stack = createNativeStackNavigator<DashboardStackParamList>();

const DashboardNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <Stack.Screen name="Dashboard" component={DashboardScreen} />
    <Stack.Screen name="HealthLog" component={HealthLogScreen} />
  </Stack.Navigator>
);

export default DashboardNavigator;
