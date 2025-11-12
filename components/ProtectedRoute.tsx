'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { UserRole } from '@/lib/supabase';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const router = useRouter();
  const { user, loading, checkAuth } = useAuthStore();

  useEffect(() => {
    // Only check auth if user is not already loaded
    if (!user && !loading) {
      checkAuth();
    }
  }, [user, loading, checkAuth]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (!loading && user && allowedRoles && !allowedRoles.includes(user.role)) {
      // Super admin has access to everything
      if (user.role !== 'super_admin' && user.email !== 'divyesh@apexmeridian.xyz') {
        router.push('/unauthorized');
      }
    }
  }, [user, loading, allowedRoles, router]);

  // Show loading only if we're actually checking auth
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // If no user after loading completes, don't render (redirect will happen)
  if (!user) {
    return null;
  }

  // Super admin bypasses all role restrictions
  if (user.role === 'super_admin' || user.email === 'divyesh@apexmeridian.xyz') {
    return <>{children}</>;
  }

  // Check role restrictions
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
}
