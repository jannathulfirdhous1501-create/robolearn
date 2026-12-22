import React, { createContext, useContext, useEffect, useCallback } from 'react';
import authService from '../services/authService';
import { useAuthStore, isValidToken } from '../store/authStore';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const setUser = useAuthStore((s) => s.setUser);
  const storeLogout = useAuthStore((s) => s.logout);

  // Silently verify persisted JWT on startup; only clear session on HTTP 401.
  // Keep cached session on temporary network/server errors so refresh never unexpectedly logs out.
  useEffect(() => {
    if (!isValidToken(token)) return;
    let cancelled = false;
    const baseUrl = import.meta.env.VITE_API_URL || '/api';

    fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 401) {
          storeLogout();
          return;
        }
        if (res.ok) {
          const data = await res.json().catch(() => null);
          if (data?.user && !cancelled) {
            setUser(data.user);
          }
        }
      })
      .catch(() => {
        // Backend unreachable: preserve cached session
      });

    return () => {
      cancelled = true;
    };
  }, [token, setUser, storeLogout]);

  const login = useCallback(async (credentials) => {
    return authService.login(credentials);
  }, []);

  const register = useCallback(async (userData) => {
    return authService.register(userData);
  }, []);

  const logout = useCallback(() => {
    authService.logout();
  }, []);

  const isAuthenticated = !!user && isValidToken(token);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        register,
        logout,
        loading: false,
        isAuthenticated,
        isAdmin: isAuthenticated && user?.role === 'admin',
        isStudent: isAuthenticated && user?.role === 'student',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
