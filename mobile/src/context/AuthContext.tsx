import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { subscribeToAuthChanges, refreshToken, getBackendUser, logout } from '../services/authService';
import { ASYNC_KEYS } from '../utils/constants';
import api from '../services/api';

interface BackendUser {
  _id: string;
  uid: string;
  name: string;
  email: string;
  age?: number;
  gender?: string;
  height?: number;
  weight?: number;
  fcmToken?: string;
  preferences?: {
    reminderSound: boolean;
    darkMode: boolean;
    language: string;
  };
}

interface AuthContextType {
  firebaseUser: User | null;
  backendUser: BackendUser | null;
  isLoading: boolean;         
  isAuthenticated: boolean;
  logout: () => Promise<void>;
  refreshBackendUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [backendUser, setBackendUser] = useState<BackendUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshBackendUser = async () => {
    try {
      const user = await getBackendUser();
      setBackendUser(user);
      await AsyncStorage.setItem(ASYNC_KEYS.USER_DATA, JSON.stringify(user));
    } catch (err) {
      console.warn('Could not refresh backend user:', err);
    }
  };

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges(async (fbUser) => {
      setFirebaseUser(fbUser);

      if (fbUser) {
        try {
          // Refresh token and store it
          const token = await refreshToken(fbUser);
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

          // Load backend user
          await refreshBackendUser();
        } catch (err) {
          console.error('Error on auth state change:', err);
        }
      } else {
        setBackendUser(null);
        delete api.defaults.headers.common['Authorization'];
      }

      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  const handleLogout = async () => {
    setIsLoading(true);
    await logout();
    setFirebaseUser(null);
    setBackendUser(null);
    setIsLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        backendUser,
        isLoading,
        isAuthenticated: !!firebaseUser,
        logout: handleLogout,
        refreshBackendUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within AuthProvider');
  }
  return context;
};

export default AuthContext;
