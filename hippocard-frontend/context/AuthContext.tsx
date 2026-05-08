'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api, User } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, userType: string, uid?: string) => Promise<void>;
  register: (data: {
    email: string;
    password: string;
    confirmPassword: string;
    userType: string;
    aadhar?: string;
    state?: string;
    city?: string;
    pincode?: string;
    name?: string;
  }) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('hippocard_user');
    const storedToken = localStorage.getItem('hippocard_token');
    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem('hippocard_user');
        localStorage.removeItem('hippocard_token');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string, userType: string, uid?: string) => {
    const response = await api.auth.login({ email, password, userType, uid });
    if (response.user) {
      setUser(response.user);
      localStorage.setItem('hippocard_user', JSON.stringify(response.user));
      if (response.token) {
        localStorage.setItem('hippocard_token', response.token);
      }
    }
  };

  const register = async (data: {
    email: string;
    password: string;
    confirmPassword: string;
    userType: string;
    aadhar?: string;
    state?: string;
    city?: string;
    pincode?: string;
    name?: string;
  }) => {
    const response = await api.auth.register(data);
    if (response.user) {
      setUser(response.user);
      localStorage.setItem('hippocard_user', JSON.stringify(response.user));
      if (response.token) {
        localStorage.setItem('hippocard_token', response.token);
      }
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('hippocard_user');
    localStorage.removeItem('hippocard_token');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
