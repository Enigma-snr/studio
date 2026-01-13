'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import type { User, UserRole } from '@/lib/types';
import { placeholderImages } from '@/lib/placeholder-images';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, role: UserRole) => void;
  signup: (name: string, email: string, password: string, role: UserRole) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // This is a simulation. In a real app, you'd check for a session.
    setLoading(false);
  }, []);

  const login = (email: string, password: string, role: UserRole) => {
    setLoading(true);
    // Simulate login
    const userImage = placeholderImages.find(p => p.id === 'user-2');
    setUser({
        uid: role === 'provider' ? 'provider-uid' : 'customer-uid',
        displayName: 'Test User',
        email,
        photoURL: userImage?.imageUrl ?? '',
        role: role,
    });
    setLoading(false);
  };

  const signup = (name: string, email: string, password: string, role: UserRole) => {
    setLoading(true);
    // Simulate signup
     const userImage = placeholderImages.find(p => p.id === 'user-2');
    setUser({
        uid: role === 'provider' ? 'provider-uid' : 'customer-uid',
        displayName: name,
        email,
        photoURL: userImage?.imageUrl ?? '',
        role,
    });
    setLoading(false);
  };

  const logout = () => {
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
