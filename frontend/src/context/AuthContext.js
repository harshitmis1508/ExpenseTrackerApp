import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '../api/authApi';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../api/axiosConfig';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // On app start, restore session from AsyncStorage so the user
  // doesn't have to log in again every time they open the app.
  useEffect(() => {
    (async () => {
      try {
        const storedUser = await AsyncStorage.getItem(USER_STORAGE_KEY);
        const storedToken = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
        if (storedUser && storedToken) {
          setUser(JSON.parse(storedUser));
        }
      } catch (e) {
        // corrupted storage — treat as logged out
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const persistSession = async (authResponse) => {
    const { token, ...userData } = authResponse;
    await AsyncStorage.setItem(TOKEN_STORAGE_KEY, token);
    await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    setUser(userData);
  };

  const login = async (email, password) => {
    setError(null);
    try {
      const response = await authApi.login({ email, password });
      await persistSession(response);
      return { success: true };
    } catch (e) {
      setError(e.message);
      return { success: false, message: e.message };
    }
  };

  const register = async (fullName, email, password) => {
    setError(null);
    try {
      const response = await authApi.register({ fullName, email, password });
      await persistSession(response);
      return { success: true };
    } catch (e) {
      setError(e.message);
      return { success: false, message: e.message };
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
    await AsyncStorage.removeItem(USER_STORAGE_KEY);
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, isLoading, error, login, register, logout, isAuthenticated: !!user }),
    [user, isLoading, error]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
