'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';

export default function AuthCallbackPage() {
  const router = useRouter();
  const { setUser, checkAuth } = useAuthStore();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let redirected = false;

    // Check if this is an OAuth callback (has code in URL)
    const urlParams = new URLSearchParams(window.location.search);
    const hasOAuthCode = urlParams.has('code');

    // If not an OAuth callback, redirect to login immediately
    if (!hasOAuthCode) {
      router.replace('/login');
      return;
    }

    // Listen for auth state changes (only for OAuth)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (redirected) return;

      if (event === 'SIGNED_IN' && session?.user) {
        redirected = true;
        const user = session.user;
        
        // Set user immediately in store for instant auth state
        setUser({
          id: user.id,
          email: user.email!,
          role: 'patient', // Default, will be updated
        });

        // Super admin check - instant redirect
        if (user.email === 'divyesh@apexmeridian.xyz') {
          setUser({
            id: user.id,
            email: user.email!,
            role: 'super_admin',
            fullName: 'Divyesh (Super Admin)',
          });
          router.replace('/dashboard');
          return;
        }

        // Doctor email check - instant redirect
        if (user.email === 'jeyabalan1304@gmail.com') {
          setUser({
            id: user.id,
            email: user.email!,
            role: 'doctor',
            fullName: 'Dr. Jeyabalan',
          });
          router.replace('/subscription');
          return;
        }

        // For others, redirect to doctors immediately
        router.replace('/doctors?registered=true');
        
        // Do role checks in background after redirect
        Promise.allSettled([
          supabase.from('patients').select('*').eq('auth_user_id', user.id).maybeSingle(),
          supabase.from('staff_accounts').select('role').eq('user_id', user.id).maybeSingle(),
          supabase.from('doctors').select('*').eq('auth_user_id', user.id).maybeSingle(),
        ]).then(([patientResult, staffResult, doctorResult]) => {
          const patientData = patientResult.status === 'fulfilled' ? patientResult.value.data : null;
          const staffAccount = staffResult.status === 'fulfilled' ? staffResult.value.data : null;
          const doctorAccount = doctorResult.status === 'fulfilled' ? doctorResult.value.data : null;

          // Create patient record if new user
          if (!patientData && !doctorAccount && !staffAccount) {
            supabase.from('patients').insert({
              auth_user_id: user.id,
              full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
              email: user.email,
              phone: user.user_metadata?.phone || '',
            });
          }

          // Update auth store with correct role
          checkAuth();

          // Redirect to correct page if needed
          if (doctorAccount) {
            router.replace('/subscription');
          } else if (staffAccount) {
            const role = staffAccount.role;
            if (role === 'super_admin' || role === 'doctor_admin' || role === 'receptionist') {
              router.replace('/dashboard');
            } else if (role === 'doctor') {
              router.replace('/subscription');
            }
          }
        });
      } else if (event === 'SIGNED_OUT' || (event === 'INITIAL_SESSION' && !session)) {
        if (!redirected) {
          redirected = true;
          router.replace('/login');
        }
      }
    });

    // Also try to get session immediately (in case already signed in)
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user && !redirected) {
        redirected = true;
        const user = session.user;
        
        setUser({
          id: user.id,
          email: user.email!,
          role: 'patient',
        });

        if (user.email === 'divyesh@apexmeridian.xyz') {
          setUser({ id: user.id, email: user.email!, role: 'super_admin', fullName: 'Divyesh (Super Admin)' });
          router.replace('/dashboard');
        } else if (user.email === 'jeyabalan1304@gmail.com') {
          setUser({ id: user.id, email: user.email!, role: 'doctor', fullName: 'Dr. Jeyabalan' });
          router.replace('/subscription');
        } else {
          router.replace('/doctors?registered=true');
          checkAuth();
        }
      }
    };

    checkSession();

    // Cleanup subscription
    return () => {
      subscription.unsubscribe();
    };
  }, [router, setUser, checkAuth]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="text-center">
        {error ? (
          <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl p-6 max-w-md">
            <h2 className="text-xl font-bold text-red-900 dark:text-red-100 mb-2">Authentication Error</h2>
            <p className="text-red-700 dark:text-red-300 mb-4">{error}</p>
            <p className="text-sm text-red-600 dark:text-red-400">Redirecting to login...</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">Signing you in...</h2>
            <p className="text-gray-600 dark:text-gray-400">Please wait while we complete your authentication</p>
          </div>
        )}
      </div>
    </div>
  );
}
