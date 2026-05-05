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
import DashboardNavigator from './DashboardNavigator';
import ChatScreen from '../screens/chatbot/ChatScreen';

// Placeholder for Phase 3–5 screens
const PlaceholderScreen = ({ route }: any) => (
  <View style={{ flex: 1, backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center' }}>
    <Text style={{ color: Colors.textSecondary, fontFamily: FontFamily.medium, fontSize: FontSize.md }}>
      {route.name} — Coming in next phase
    </Text>
  </View>
);

export type MainTabParamList = {
  Home: undefined;
  Medicines: undefined;
  Scanner: undefined;
  Chat: undefined;
  Profile: undefined;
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
        component={DashboardNavigator}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="📊" label="Health" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ChatScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🧠" label="Chat" focused={focused} />
          ),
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
