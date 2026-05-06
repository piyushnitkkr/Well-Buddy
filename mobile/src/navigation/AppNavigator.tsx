import React from 'react';
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native';
import { View, ActivityIndicator, StyleSheet, Image } from 'react-native';
import { useAuthContext } from '../context/AuthContext';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import { Colors } from '../theme/colors';
import { ErrorBoundary } from '../components/common/ErrorBoundary';

interface AppNavigatorProps {
  navigationRef?: React.RefObject<NavigationContainerRef<any> | null>;
}

const AppNavigator: React.FC<AppNavigatorProps> = ({ navigationRef }) => {
  const { isAuthenticated, isLoading } = useAuthContext();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Image
          source={require('../../assets/logo.png')}
          style={styles.splashLogo}
          resizeMode="contain"
        />
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 32 }} />
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <NavigationContainer ref={navigationRef}>
        {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
      </NavigationContainer>
    </ErrorBoundary>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashLogo: { width: 200, height: 80 },
});

export default AppNavigator;
