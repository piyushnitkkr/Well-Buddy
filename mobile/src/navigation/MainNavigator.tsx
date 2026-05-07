import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { Colors } from '../theme/colors';
import { Spacing, Radius } from '../theme/spacing';
import { FontFamily, FontSize } from '../theme/typography';

// Screens
import HomeScreen from '../screens/home/HomeScreen';
import MedicineNavigator from './MedicineNavigator';
import ScannerNavigator from './ScannerNavigator';
import ChatScreen from '../screens/chatbot/ChatScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import DashboardScreen from '../screens/dashboard/DashboardScreen';
import HealthLogScreen from '../screens/dashboard/HealthLogScreen';

export type MainTabParamList = {
  Home: undefined;
  Medicines: undefined;
  Scanner: undefined;
  Chat: undefined;
  Profile: undefined;
  Health: undefined;
  HealthLog: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

const TabIcon = ({
  emoji,
  label,
  focused,
}: {
  emoji: string;
  label: string;
  focused: boolean;
}) => (
  <View style={[styles.tabItem, focused && styles.tabItemActive]}>
    <Text style={styles.tabEmoji}>{emoji}</Text>
    <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{label}</Text>
  </View>
);

const MainNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🏠" label="Home" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Medicines"
        component={MedicineNavigator}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="💊" label="Meds" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Scanner"
        component={ScannerNavigator}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="📷" label="Scan" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Chat"
        component={ChatScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🧠" label="Chat" focused={focused} />
          ),
        }}
      />
       <Tab.Screen
        name="Health"
        component={DashboardScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="📊" label="Health" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="HealthLog"
        component={HealthLogScreen}
        options={{
          tabBarButton: () => null,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarButton: () => null, // Hide from tab bar but keep for navigation
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.bgCard,
    borderTopColor: Colors.border,
    borderTopWidth: 1,
    height: Platform.OS === 'ios' ? 84 : 68,
    paddingBottom: Platform.OS === 'ios' ? 20 : 8,
    paddingTop: 8,
    paddingHorizontal: Spacing.base,
  },
  tabItem: {
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: Radius.md,
    minWidth: 56,
  },
  tabItemActive: {
    backgroundColor: Colors.primarySurface,
  },
  tabEmoji: {
    fontSize: 20,
    marginBottom: 2,
  },
  tabLabel: {
    fontSize: 10,
    fontFamily: FontFamily.medium,
    color: Colors.textMuted,
  },
  tabLabelActive: {
    color: Colors.primaryLight,
  },
});

export default MainNavigator;
