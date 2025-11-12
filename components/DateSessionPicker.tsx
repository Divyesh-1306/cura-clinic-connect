'use client';

import { useState } from 'react';

export interface DateSessionPickerProps {
  onChange: (value: { date: string; session: 'morning' | 'afternoon' | 'evening' }) => void;
}

export default function DateSessionPicker({ onChange }: DateSessionPickerProps) {
  const [date, setDate] = useState<string>('');
  const [session, setSession] = useState<'morning' | 'afternoon' | 'evening' | ''>('');

  const handleDate = (v: string) => {
    setDate(v);
    if (v && session) onChange({ date: v, session });
  };

  const handleSession = (v: 'morning' | 'afternoon' | 'evening') => {
    setSession(v);
    if (date && v) onChange({ date, session: v });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Choose Date</label>
        <input
          type="date"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
          value={date}
          onChange={(e) => handleDate(e.target.value)}
          min={new Date().toISOString().split('T')[0]}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Choose Session</label>
        <div className="grid grid-cols-3 gap-2">
          {['morning','afternoon','evening'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => handleSession(s as 'morning'|'afternoon'|'evening')}
              className={`px-4 py-2 rounded-lg border ${session===s ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-900 border-gray-300 hover:bg-gray-50'}`}
            >
              {s[0].toUpperCase()+s.slice(1)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
