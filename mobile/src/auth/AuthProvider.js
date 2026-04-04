import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChange, signOut as authSignOut } from '../../../shared-configs/authHelpers.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Subscribe to auth state changes
    const unsubscribe = onAuthStateChange((authUser, authRole) => {
      setUser(authUser);
      setRole(authRole);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signOut = async () => {
    await authSignOut();
    setUser(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ user, role, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
