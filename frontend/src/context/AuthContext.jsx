import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const loginDemo = useCallback(async () => {
    const res = await api.post('/auth/demo');
    api.setToken(res.token);
    setUser(res.user);
    setBusiness(res.business);
    return res;
  }, []);

  const refreshProfile = useCallback(async () => {
    const res = await api.get('/business/profile');
    setUser(res.user);
    setBusiness(res.business);
    return res;
  }, []);

  useEffect(() => {
    let mounted = true;
    async function bootstrap() {
      try {
        const existingToken = api.getToken();
        if (existingToken) {
          const res = await api.get('/auth/me');
          if (mounted) {
            setUser(res.user);
            setBusiness(res.business);
          }
        } else {
          const res = await api.post('/auth/demo');
          if (mounted) {
            api.setToken(res.token);
            setUser(res.user);
            setBusiness(res.business);
          }
        }
      } catch {
        // Fallback to demo login if stored token expired
        try {
          const res = await api.post('/auth/demo');
          if (mounted) {
            api.setToken(res.token);
            setUser(res.user);
            setBusiness(res.business);
          }
        } catch {
          if (mounted) {
            api.setToken('');
            setUser(null);
            setBusiness(null);
          }
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    bootstrap();
    return () => {
      mounted = false;
    };
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    api.setToken(res.token);
    setUser(res.user);
    setBusiness(res.business);
    return res;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    api.setToken(res.token);
    setUser(res.user);
    setBusiness(res.business);
    return res;
  };

  const logout = () => {
    api.setToken('');
    setUser(null);
    setBusiness(null);
    setAuthModalOpen(true);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        business,
        setBusiness,
        setUser,
        loading,
        login,
        register,
        loginDemo,
        logout,
        refreshProfile,
        authModalOpen,
        setAuthModalOpen,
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
