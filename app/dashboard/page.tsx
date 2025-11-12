'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Activity } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading, checkAuth } = useAuthStore();

  // Check auth on mount
  useEffect(() => {
    if (!user && !loading) {
      checkAuth();
    }
  }, [user, loading, checkAuth]);

  useEffect(() => {
    // Redirect patients to doctors page
    if (user?.role === 'patient') {
      router.push('/doctors');
    }
  }, [user, router]);

  // Show analytics placeholder for staff roles
  if (user?.role === 'patient') {
    return null; // Will redirect
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Real-time overview is coming soon.</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 p-8 text-center">
        <Activity className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto mb-3" />
        <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">Real-time stats coming soon</p>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Connect your database to see live appointments, patients, revenue, and reminders here.
        </p>
      </div>
    </div>
  );
}
