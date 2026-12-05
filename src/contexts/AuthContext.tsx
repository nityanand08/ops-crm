import React, { createContext, useContext, useState } from 'react';

interface AuthUser {
  email: string;
  role: string;
  name: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

function readInitialAuth(): AuthUser | null {
  try {
    const savedAuth = localStorage.getItem('crm_auth');
    if (savedAuth) {
      const parsed = JSON.parse(savedAuth);
      return parsed?.user ?? null;
    }
  } catch {
    // Ignore invalid storage
  }
  return null;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => readInitialAuth());
  const isAuthenticated = Boolean(user);

  const login = async (email: string, password: string): Promise<boolean> => {
    if (email === 'admin@crm.com' && password === 'admin123') {
      const userData: AuthUser = { email, role: 'admin', name: 'Admin User' };
      setUser(userData);
      localStorage.setItem('crm_auth', JSON.stringify({ user: userData }));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('crm_auth');
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
