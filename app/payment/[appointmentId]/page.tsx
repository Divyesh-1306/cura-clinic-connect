'use client';

import { useParams, useRouter } from 'next/navigation';
import RazorpayCheckout from '@/components/RazorpayCheckout';
import ProtectedRoute from '@/components/ProtectedRoute';
import Link from 'next/link';
import { useState } from 'react';

export default function PaymentPage() {
  const params = useParams();
  const router = useRouter();
  const appointmentId = params?.appointmentId as string;
  const [status, setStatus] = useState<'idle'|'success'|'error'>('idle');
  const [error, setError] = useState('');

  return (
    <ProtectedRoute allowedRoles={['patient']}>
      <div className="p-6 space-y-6 max-w-xl mx-auto">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Payment</h1>
          <p className="text-gray-600 mt-1">Pay securely for your appointment.</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
          <p className="text-sm text-gray-700">Appointment Reference: <span className="font-semibold">{appointmentId}</span></p>
          <RazorpayCheckout
            appointmentId={appointmentId}
            amountInPaise={50000} // Placeholder: ₹500
            patient={{ name: 'Patient', email: 'patient@example.com', contact: '9999999999' }}
            onSuccess={(payload) => {
              setStatus('success');
              router.push(`/dashboard?paid=${appointmentId}`);
            }}
            onError={(err) => {
              setError(err?.message || 'Payment failed');
              setStatus('error');
            }}
          />
          {status === 'success' && (
            <div className="bg-green-50 text-green-700 px-4 py-2 rounded text-sm">Payment successful!</div>
          )}
          {status === 'error' && (
            <div className="bg-red-50 text-red-600 px-4 py-2 rounded text-sm">{error}</div>
          )}
          <div className="text-center">
            <Link href={`/doctors`} className="text-sm text-gray-600 hover:text-gray-900">Back to doctors</Link>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
