import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChange, signOut as authSignOut } from '../../../shared-configs/authHelpers.js';
import { registerForPushNotificationsAsync } from '../lib/NotificationHelper';
import supabase from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Subscribe to auth state changes
    const unsubscribe = onAuthStateChange(async (authUser, authRole) => {
      setUser(authUser);
      setRole(authRole);
      setLoading(false);

      if (authUser) {
        // Register push token when user is logged in
        const token = await registerForPushNotificationsAsync();
        if (token) {
          await supabase.from('users').update({ push_token: token }).eq('id', authUser.id);
        }
      }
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
