'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/lib/supabase';

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const { checkAuth, setUser } = useAuthStore();

  useEffect(() => {
    // Check auth on mount
    checkAuth();

    // Listen to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          // Refresh user data when signed in or token refreshed
          await checkAuth();
        } else if (event === 'SIGNED_OUT') {
          // Clear user data when signed out
          setUser(null);
        }
      }
    );

    // Cleanup subscription
    return () => {
      subscription.unsubscribe();
    };
  }, [checkAuth, setUser]);

  return <>{children}</>;
}
