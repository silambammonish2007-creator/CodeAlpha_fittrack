import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  fetchUserProfile,
  loginUser,
  logoutUser,
  registerUser,
  requestPasswordReset,
  subscribeToAuth,
  updateUserProfile,
} from '../services/authService';
import { isFirebaseConfigured } from '../services/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuth((profile) => {
      setUser(profile);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const register = async (payload) => {
    const profile = await registerUser(payload);
    setUser(profile);
    return profile;
  };

  const login = async (payload) => {
    const profile = await loginUser(payload);
    setUser(profile);
    return profile;
  };

  const logout = async () => {
    await logoutUser();
    setUser(null);
  };

  const resetPassword = async (email) => requestPasswordReset(email);

  const saveProfile = async (updates) => {
    if (!user?.userId) throw new Error('Not authenticated.');
    const updated = await updateUserProfile(user.userId, updates);
    setUser(updated);
    return updated;
  };

  const refreshProfile = useCallback(async () => {
    if (!user?.userId) return null;
    const fresh = await fetchUserProfile(user.userId, {
      fullName: user.fullName,
      email: user.email,
    });
    if (fresh) setUser(fresh);
    return fresh;
  }, [user?.userId, user?.fullName, user?.email]);

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        isFirebaseConfigured,
        register,
        login,
        logout,
        resetPassword,
        saveProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
