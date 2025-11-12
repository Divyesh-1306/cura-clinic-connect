'use client';

export default function BookingsPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Bookings</h1>
        <p className="text-gray-600 mt-1">Appointment scheduling will be connected soon.</p>
      </div>

      <div className="bg-white rounded-xl border border-dashed border-gray-300 p-8 text-center">
        <p className="text-lg font-semibold text-gray-900">Bookings list coming soon</p>
        <p className="text-sm text-gray-600 mt-1">
          Once connected to your database, upcoming and past appointments will appear here.
        </p>
      </div>
    </div>
  );
}
