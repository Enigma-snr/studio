'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import type { User } from '@/lib/types';
import { mockProviders, mockCustomers } from '@/lib/mock-data';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string, role: 'customer' | 'provider') => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const allUsers = [...mockProviders, ...mockCustomers];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const storedUser = sessionStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    setLoading(true);
    // Simulate API call
    await new Promise(r => setTimeout(r, 1000));
    
    const foundUser = allUsers.find(u => u.email === email);

    if (foundUser) {
      sessionStorage.setItem('user', JSON.stringify(foundUser));
      setUser(foundUser);
      setLoading(false);
      return Promise.resolve();
    } else {
      setLoading(false);
      return Promise.reject(new Error('User not found'));
    }
  };

  const signup = async (name: string, email: string, password: string, role: 'customer' | 'provider') => {
    setLoading(true);
    // Simulate API call
    await new Promise(r => setTimeout(r, 1000));

    const existingUser = allUsers.find(u => u.email === email);
    if (existingUser) {
        setLoading(false);
        return Promise.reject(new Error('Email is already in use.'));
    }

    const newUser: User = {
        uid: role === 'provider' ? 'provider-uid-new' : 'customer-uid-new',
        displayName: name,
        email,
        photoURL: '',
        role,
        ...(role === 'provider' ? { category: 'New Service', location: 'Unknown', rating: 0, reviews: 0, bio: '', specialties: [] } : {})
    };
    sessionStorage.setItem('user', JSON.stringify(newUser));
    setUser(newUser);
    setLoading(false);
    return Promise.resolve();
  };

  const logout = () => {
    sessionStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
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
