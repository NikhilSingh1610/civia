import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { shouldBypassAuth, DEV_CONFIG } from '../config/dev';

interface User {
  id: string;
  name: string;
  email: string;
  phoneNumber?: string;
  region?: string;
  state?: string;
  city?: string;
  avatar?: string;
  role?: 'user' | 'admin';
  isAuthenticated: boolean;
}

interface UserContextType {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
  isLoading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

interface UserProviderProps {
  children: ReactNode;
}

export const UserProvider: React.FC<UserProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing user session on app load
  useEffect(() => {
    const checkAuthStatus = () => {
      try {
        // Dev mode: bypass authentication
        if (shouldBypassAuth()) {
          console.log('🚀 Dev Mode: Bypassing authentication');
          setUser(DEV_CONFIG.MOCK_USER);
          setIsLoading(false);
          return;
        }

        const savedUser = localStorage.getItem('civiaUser');
        if (savedUser) {
          const userData = JSON.parse(savedUser);
          setUser(userData);
        }
      } catch (error) {
        console.error('Failed to parse saved user data:', error);
        localStorage.removeItem('civiaUser');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthStatus();
  }, []);

  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem('civiaUser', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('civiaUser');
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      localStorage.setItem('civiaUser', JSON.stringify(updatedUser));
    }
  };

  const value = {
    user,
    login,
    logout,
    updateUser,
    isLoading,
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};
