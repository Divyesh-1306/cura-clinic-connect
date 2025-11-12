'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import DateSessionPicker from '@/components/DateSessionPicker';
import Link from 'next/link';

export default function BookDoctorPage() {
  const params = useParams();
  const router = useRouter();
  const doctorId = params?.id as string;
  const [selection, setSelection] = useState<{date: string; session: 'morning'|'afternoon'|'evening'} | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const handleCreateAppointment = async () => {
    if (!selection) return;
    setCreating(true);
    setError('');
    try {
      // Placeholder create on backend - integrate Supabase later
      const fakeAppointmentId = `${doctorId}-${Date.now()}`;
      router.push(`/payment/${fakeAppointmentId}`);
    } catch (e: any) {
      setError(e.message || 'Failed to create appointment');
    } finally {
      setCreating(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['patient']}>
      <div className="p-6 space-y-6 max-w-2xl mx-auto">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Book Appointment</h1>
          <p className="text-gray-600 mt-1">Select a date and session with this doctor.</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
          <DateSessionPicker onChange={setSelection} />
          {error && <div className="bg-red-50 text-red-600 px-4 py-2 rounded">{error}</div>}
          <button
            type="button"
            disabled={!selection || creating}
            onClick={handleCreateAppointment}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:bg-gray-400"
          >
            {creating ? 'Creating...' : selection ? 'Proceed to Payment' : 'Select date & session'}
          </button>
          <div className="text-center">
            <Link href="/doctors" className="text-sm text-gray-600 hover:text-gray-900">Back to doctors list</Link>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
