'use client';

export default function ConsultationsPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Consultations</h1>
        <p className="text-gray-600 mt-1">Consultation records will be available soon.</p>
      </div>

      <div className="bg-white rounded-xl border border-dashed border-gray-300 p-8 text-center">
        <p className="text-lg font-semibold text-gray-900">Consultations coming soon</p>
        <p className="text-sm text-gray-600 mt-1">
          You&apos;ll be able to review diagnoses, prescriptions, and notes once connected to the database.
        </p>
      </div>
    </div>
  );
}
