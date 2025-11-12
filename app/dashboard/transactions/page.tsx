'use client';

export default function TransactionsPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Transactions</h1>
        <p className="text-gray-600 mt-1">Billing and payments will be connected soon.</p>
      </div>
      <div className="bg-white rounded-xl border border-dashed border-gray-300 p-8 text-center">
        <p className="text-lg font-semibold text-gray-900">Transactions coming soon</p>
        <p className="text-sm text-gray-600 mt-1">Once integrated, payment history and revenue stats will show up here.</p>
      </div>
    </div>
  );
}
