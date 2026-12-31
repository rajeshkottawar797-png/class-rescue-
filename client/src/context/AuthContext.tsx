import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch, getStoredToken } from '../api';
import { User, UserRole } from '../types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, role: UserRole, remember: boolean) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }
    apiFetch<{ user: User }>('/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => {
        localStorage.removeItem('classrescue_token');
        sessionStorage.removeItem('classrescue_token');
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string, role: UserRole, remember: boolean) => {
    const res = await apiFetch<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, role }),
    });

    if (remember) {
      localStorage.setItem('classrescue_token', res.token);
      sessionStorage.removeItem('classrescue_token');
    } else {
      sessionStorage.setItem('classrescue_token', res.token);
      localStorage.removeItem('classrescue_token');
    }
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    localStorage.removeItem('classrescue_token');
    sessionStorage.removeItem('classrescue_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
