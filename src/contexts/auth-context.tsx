'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import type { User, UserRole } from '@/lib/types';
import { placeholderImages } from '@/lib/placeholder-images';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, role: UserRole) => Promise<void>;
  signup: (name: string, email: string, password: string, role: UserRole) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate checking for an existing session
    setLoading(true);
    const storedUser = sessionStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string, role: UserRole) => {
    return new Promise<void>(async (resolve) => {
      setLoading(true);
      // Simulate API call
      await new Promise(r => setTimeout(r, 1000));
      const userImage = placeholderImages.find(p => p.id === 'user-2');
      const loggedInUser: User = {
          uid: role === 'provider' ? 'provider-uid' : 'customer-uid',
          displayName: role === 'provider' ? 'Test Provider' : 'Test Customer',
          email,
          photoURL: userImage?.imageUrl ?? '',
          role: role,
      };
      sessionStorage.setItem('user', JSON.stringify(loggedInUser));
      setUser(loggedInUser);
      setLoading(false);
      resolve();
    });
  };

  const signup = async (name: string, email: string, password: string, role: UserRole) => {
    return new Promise<void>(async (resolve) => {
      setLoading(true);
      // Simulate API call
      await new Promise(r => setTimeout(r, 1000));
      const userImage = placeholderImages.find(p => p.id === 'user-2');
      const newUser: User = {
          uid: role === 'provider' ? 'provider-uid' : 'customer-uid',
          displayName: name,
          email,
          photoURL: userImage?.imageUrl ?? '',
          role,
      };
      sessionStorage.setItem('user', JSON.stringify(newUser));
      setUser(newUser);
      setLoading(false);
      resolve();
    });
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
