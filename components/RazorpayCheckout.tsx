'use client';

import { useEffect, useState } from 'react';

declare global {
  interface Window {
    Razorpay: any;
  }
}

export interface RazorpayCheckoutProps {
  appointmentId: string;
  amountInPaise: number; // 50000 = ₹500.00
  patient: { name?: string; email?: string; contact?: string };
  onSuccess?: (payload: any) => void;
  onError?: (err: any) => void;
}

export default function RazorpayCheckout({ appointmentId, amountInPaise, patient, onSuccess, onError }: RazorpayCheckoutProps) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => setReady(true);
    script.onerror = () => setReady(false);
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const beginPayment = async () => {
    try {
      const res = await fetch('/api/payment/razorpay-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amountInPaise, receipt: `apt_${appointmentId}` }),
      });
      const order = await res.json();
      if (!res.ok) throw new Error(order?.error || 'Failed to create order');

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: 'CURA',
        description: 'Appointment Payment',
        order_id: order.id,
        prefill: { name: patient.name, email: patient.email, contact: patient.contact },
        notes: { appointmentId },
        theme: { color: '#2563EB' },
        handler: function (response: any) {
          onSuccess?.(response);
        },
        modal: {
          ondismiss: function () {},
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      onError?.(err);
    }
  };

  return (
    <button
      type="button"
      disabled={!ready}
      onClick={beginPayment}
      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:bg-gray-400"
    >
      {ready ? 'Pay with Razorpay' : 'Loading Payment...'}
    </button>
  );
}
