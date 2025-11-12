'use client';

import { MapPin, Star, Clock, Award, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export interface DoctorCardProps {
  id: string;
  full_name: string;
  specialization?: string;
  city?: string;
  clinic_name?: string;
}

export default function DoctorCard({ id, full_name, specialization, city, clinic_name }: DoctorCardProps) {
  return (
    <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl border border-gray-100 hover:border-blue-200 overflow-hidden transition-all duration-500 transform hover:-translate-y-2">
      {/* Gradient Header */}
      <div className="h-2 bg-gradient-to-r from-blue-500 via-blue-600 to-green-500"></div>
      
      <div className="p-6">
        {/* Doctor Avatar & Badge */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-green-100 rounded-xl flex items-center justify-center text-2xl font-bold text-blue-700 group-hover:scale-110 transition-transform duration-300 shadow-md">
              {full_name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                <span className="text-xs font-semibold text-yellow-700 bg-yellow-50 px-2 py-0.5 rounded-full">
                  Verified
                </span>
              </div>
            </div>
          </div>
          
          {/* Rating */}
          <div className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded-lg">
            <Star className="w-4 h-4 text-green-600 fill-green-600" />
            <span className="text-sm font-bold text-green-700">4.8</span>
          </div>
        </div>

        {/* Doctor Info */}
        <div className="mb-4">
          <h3 className="text-xl font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
            {full_name}
          </h3>
          {specialization && (
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
              <p className="text-sm font-medium text-blue-600">{specialization}</p>
            </div>
          )}
          
          {/* Location & Clinic */}
          {(clinic_name || city) && (
            <div className="flex items-start gap-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
              <MapPin className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <span className="font-medium">
                {clinic_name && <span className="text-gray-900">{clinic_name}</span>}
                {clinic_name && city && <span className="mx-1.5">•</span>}
                {city}
              </span>
            </div>
          )}
        </div>

        {/* Quick Info */}
        <div className="flex items-center gap-4 mb-4 text-xs text-gray-600">
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-green-600" />
            <span>Available Today</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
            <span>Online</span>
          </div>
        </div>

        {/* Action Button */}
        <Link 
          href={`/doctors/${id}/book`} 
          className="group/btn relative w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3.5 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-[1.02] flex items-center justify-center gap-2 overflow-hidden"
        >
          <span className="relative z-10">Book Appointment</span>
          <ArrowRight className="w-5 h-5 relative z-10 group-hover/btn:translate-x-1 transition-transform" />
          <div className="absolute inset-0 bg-gradient-to-r from-green-600 to-blue-600 opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300"></div>
        </Link>

        {/* Consultation Fee */}
        <div className="mt-3 text-center">
          <span className="text-xs text-gray-500">Consultation from</span>
          <span className="text-sm font-bold text-gray-900 ml-1">₹500</span>
        </div>
      </div>
    </div>
  );
}
