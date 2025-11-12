'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import DoctorCard from '@/components/DoctorCard';
import { Search, MapPin, Users, Award, Clock, Shield, Star, CheckCircle2, Menu, User, Bell, LogOut, Calendar, X } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import ThemeToggle from '@/components/ThemeToggle';

interface Doctor {
  id: string;
  full_name: string;
  specialization?: string;
  city?: string;
  clinic_name?: string;
}

function DoctorsContent() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [userDetails, setUserDetails] = useState<any>(null);
  const [reminders, setReminders] = useState<any[]>([]);
  const [showWelcome, setShowWelcome] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, logout } = useAuthStore();

  // Check if user just registered
  useEffect(() => {
    if (searchParams.get('registered') === 'true') {
      setShowWelcome(true);
    }
  }, [searchParams]);

  useEffect(() => {
    const load = async () => {
      try {
        const { data, error } = await supabase.from('doctors').select('*').order('full_name');
        if (error) throw error;
        setDoctors((data || []) as Doctor[]);
      } catch (e) {
        // Fallback sample list if table not present yet
        setDoctors([
          { id: '1', full_name: 'Dr. John Smith', specialization: 'General Physician', city: 'Bengaluru', clinic_name: 'CURA Clinic' },
          { id: '2', full_name: 'Dr. Priya Sharma', specialization: 'Dermatology', city: 'Mumbai', clinic_name: 'CURA Skin Center' },
        ]);
      } finally {
        setLoading(false);
      }
    };
    load();
    loadUserDetails();
    loadReminders();
  }, []);

  const loadUserDetails = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('patients')
          .select('*')
          .eq('auth_user_id', user.id)
          .single();
        if (data) setUserDetails(data);
      }
    } catch (e) {
      console.error('Error loading user details:', e);
    }
  };

  const loadReminders = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('reminders')
          .select('*')
          .eq('patient_id', user.id)
          .order('reminder_date', { ascending: true })
          .limit(3);
        if (data) setReminders(data);
      }
    } catch (e) {
      console.error('Error loading reminders:', e);
    }
  };

  const handleLogout = async () => {
    await logout();
    // Redirect is handled by the logout function in auth store
  };

  const filtered = doctors.filter((d) => !city || (d.city || '').toLowerCase().includes(city.toLowerCase()));
  const quickCities = ['Bengaluru', 'Mumbai', 'Chennai', 'Delhi'];

  // Show login prompt if not authenticated
  if (!user && !loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Login Required</h2>
          <p className="text-gray-600 mb-6">Please login to find and book appointments with doctors.</p>
          <div className="space-y-3">
            <button
              onClick={() => router.push('/login')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors"
            >
              Login
            </button>
            <button
              onClick={() => router.push('/signup')}
              className="w-full bg-white border-2 border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold py-3 rounded-lg transition-colors"
            >
              Sign Up
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900" style={{ fontFamily: 'Inter, -apple-system, system-ui, sans-serif' }}>
        {/* Navigation - Matching About Page Style */}
        <nav className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link href="/about" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                <Image src="/logo.png" alt="CURA Logo" width={40} height={40} className="object-contain" />
                <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">CURA</span>
              </Link>
              <div className="hidden md:flex items-center gap-6">
                <ThemeToggle />
                <Link href="/" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 font-medium transition-colors">Home</Link>
                <Link href="/doctors" className="text-blue-600 dark:text-blue-400 font-semibold hover:text-blue-700 dark:hover:text-blue-300 transition-colors">Doctors</Link>
                {(user?.email === 'divyesh@apexmeridian.xyz' || user?.role === 'super_admin') && (
                  <>
                    <Link href="/dashboard" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 font-medium transition-colors">Dashboard</Link>
                    <Link href="/dashboard/patients" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 font-medium transition-colors">Patients</Link>
                    <Link href="/dashboard/bookings" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 font-medium transition-colors">Bookings</Link>
                    <Link href="/dashboard/consultations" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 font-medium transition-colors">Consultations</Link>
                    <Link href="/dashboard/reminders" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 font-medium transition-colors">Reminders</Link>
                    <Link href="/dashboard/transactions" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 font-medium transition-colors">Transactions</Link>
                    <Link href="/dashboard/settings" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 font-medium transition-colors">Settings</Link>
                  </>
                )}
                <Link href="/about" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 font-medium transition-colors">About</Link>
                <Link href="/contact" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 font-medium transition-colors">Contact</Link>
              </div>
              <div className="flex items-center gap-4">
                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300 font-medium rounded-lg transition-all"
                  >
                    <User className="w-5 h-5" />
                    <span>Profile</span>
                  </button>
                  
                  {showProfileMenu && (
                    <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden z-50">
                      {/* User Details Section */}
                      <div className="bg-gradient-to-r from-blue-600 to-green-500 p-6 text-white">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                            <User className="w-6 h-6" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-lg">{userDetails?.full_name || 'User'}</h3>
                              {(user?.email === 'divyesh@apexmeridian.xyz' || user?.role === 'super_admin') && (
                                <span className="px-2 py-0.5 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full">
                                  SUPER ADMIN
                                </span>
                              )}
                            </div>
                            <p className="text-blue-100 text-sm">{userDetails?.email || user?.email}</p>
                          </div>
                        </div>
                        <div className="text-sm text-blue-100">
                          <p>Phone: {userDetails?.phone || 'Not provided'}</p>
                          <p>Age: {userDetails?.age || 'N/A'}</p>
                          {(user?.email === 'divyesh@apexmeridian.xyz' || user?.role === 'super_admin') && (
                            <p className="mt-2 text-yellow-200 font-semibold">⚡ Full System Access</p>
                          )}
                        </div>
                      </div>

                      {/* Session Info */}
                      <div className="p-4 border-b border-gray-100 dark:border-gray-700">
                        <div className="flex items-center gap-3 text-sm">
                          <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                            <Calendar className="w-5 h-5 text-green-600 dark:text-green-400" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-gray-100">Active Session</p>
                            <p className="text-gray-600 dark:text-gray-400">Logged in since {new Date().toLocaleDateString()}</p>
                          </div>
                        </div>
                      </div>

                      {/* Reminders */}
                      <div className="p-4 border-b border-gray-100 dark:border-gray-700 max-h-48 overflow-y-auto">
                        <div className="flex items-center gap-2 mb-3">
                          <Bell className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                          <h4 className="font-semibold text-gray-900 dark:text-gray-100">Upcoming Reminders</h4>
                        </div>
                        {reminders.length > 0 ? (
                          <div className="space-y-2">
                            {reminders.map((reminder, idx) => (
                              <div key={idx} className="text-sm bg-yellow-50 dark:bg-yellow-900/30 p-2 rounded-lg">
                                <p className="font-medium text-gray-900 dark:text-gray-100">{reminder.title || 'Reminder'}</p>
                                <p className="text-gray-600 dark:text-gray-400 text-xs">{new Date(reminder.reminder_date).toLocaleString()}</p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500 dark:text-gray-400">No upcoming reminders</p>
                        )}
                      </div>

                      {/* Logout */}
                      <button
                        onClick={handleLogout}
                        className="w-full p-4 flex items-center gap-3 text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="w-5 h-5" />
                        <span className="font-semibold">Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* Welcome Message for New Users */}
        {showWelcome && (
          <div className="bg-gradient-to-r from-green-500 to-blue-600 text-white py-4 px-4 relative">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Welcome to CURA! 🎉</h3>
                  <p className="text-blue-50">Your account has been created successfully. Find and book appointments with top doctors below.</p>
                </div>
              </div>
              <button
                onClick={() => setShowWelcome(false)}
                className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Hero Section - Matching About Page Style */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 tracking-wider uppercase mb-4">
                FIND YOUR DOCTOR
              </p>
              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-gray-100 leading-tight mb-6">
                Browse verified healthcare{' '}
                <span className="text-blue-600 dark:text-blue-400">professionals</span> & book{' '}
                <span className="text-green-600 dark:text-green-400">appointments</span> instantly.
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
                Find trusted doctors across top cities and book consultations seamlessly through WhatsApp.
              </p>
            </div>
            
            {/* Stats Cards - About Page Style */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg border border-gray-100 dark:border-gray-700 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-4 shadow-lg">
                  <Users className="w-7 h-7 text-white" />
                </div>
                <div className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">{doctors.length > 0 ? doctors.length : '2K'}+</div>
                <div className="text-gray-600 dark:text-gray-300 font-medium">Verified Doctors</div>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg border border-gray-100 dark:border-gray-700 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mb-4 shadow-lg">
                  <Award className="w-7 h-7 text-white" />
                </div>
                <div className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">50+</div>
                <div className="text-gray-600 dark:text-gray-300 font-medium">Specializations</div>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg border border-gray-100 dark:border-gray-700 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-green-500 rounded-xl flex items-center justify-center mb-4 shadow-lg">
                  <Clock className="w-7 h-7 text-white" />
                </div>
                <div className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">24/7</div>
                <div className="text-gray-600 dark:text-gray-300 font-medium">Patient Support</div>
              </div>
            </div>
          </div>
        </section>

        {/* Search Bar - About Page Style */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="p-8">
              <div className="flex flex-col md:flex-row gap-4 items-stretch">
                <div className="relative flex-1">
                  <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search by city or specialization…"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full pl-14 pr-6 py-4 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 text-base"
                  />
                </div>
                <button
                  onClick={() => setCity(city)}
                  className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  Search
                </button>
                <button
                  className="px-6 py-4 bg-green-50 dark:bg-green-900/30 hover:bg-green-100 dark:hover:bg-green-900/50 text-green-700 dark:text-green-300 font-semibold rounded-xl transition-all flex items-center justify-center gap-2 border border-green-200 dark:border-green-800"
                >
                  <MapPin className="w-5 h-5" />
                  Near Me
                </button>
              </div>
              
              {/* City Chips */}
              <div className="mt-6 flex flex-wrap gap-3 items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">Popular Cities:</span>
                {quickCities.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCity(c)}
                    className="px-5 py-2 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded-lg transition-all text-sm font-medium border border-blue-200 dark:border-blue-800"
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Doctor Cards Section */}
        <div className="max-w-7xl mx-auto px-6 py-20">
          {/* Section Header */}
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2" style={{ fontFamily: 'Poppins, sans-serif' }}>
                {city ? `Doctors in ${city}` : 'Featured Healthcare Professionals'}
              </h2>
              <p className="text-gray-500 dark:text-gray-400 flex items-center gap-2 text-base">
                {filtered.length} verified professionals available
                {filtered.length > 0 && (
                  <>
                    <span className="text-gray-300 dark:text-gray-600">•</span>
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    <span className="text-gray-700 dark:text-gray-300 font-medium">4.8 average rating</span>
                  </>
                )}
              </p>
            </div>
            {city && (
              <button
                onClick={() => setCity('')}
                className="px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all font-medium shadow-sm"
              >
                Clear Filters
              </button>
            )}
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-32">
              <div className="relative w-20 h-20">
                <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
              <p className="mt-8 text-gray-600 font-medium text-lg">Loading professionals...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-32 bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm">
              <div className="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="w-12 h-12 text-slate-400 dark:text-slate-500" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-3" style={{ fontFamily: 'Poppins, sans-serif' }}>No doctors found</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-8 text-lg">Try adjusting your search criteria</p>
              <button
                onClick={() => setCity('')}
                className="px-8 py-3.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all font-semibold shadow-lg"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((doc, index) => (
                <div
                  key={doc.id}
                  className="animate-fadeIn"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <DoctorCard {...doc} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Trust & Experience Section - About Page Style */}
        <div className="bg-white dark:bg-gray-800 py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              {/* Left - Illustration */}
              <div className="relative">
                <div className="bg-gradient-to-br from-blue-100 to-green-100 dark:from-blue-900/30 dark:to-green-900/30 rounded-2xl p-12 shadow-xl border border-transparent dark:border-gray-700">
                  <div className="text-center">
                    <div className="w-32 h-32 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                      <CheckCircle2 className="w-16 h-16 text-green-500 dark:text-green-400" />
                    </div>
                    <p className="text-2xl font-bold text-gray-800 dark:text-gray-200">
                      Healthcare Made Simple
                    </p>
                  </div>
                </div>
              </div>

              {/* Right - Content */}
              <div>
                <h2 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                  Trusted by <span className="text-blue-600 dark:text-blue-400">10,000+</span><br />patients daily
                </h2>
                <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
                  CURA brings the human touch back to healthcare — powered by WhatsApp for seamless communication and appointments.
                </p>

                {/* Trust Badges */}
                <div className="space-y-4">
                  <div className="flex items-start gap-4 bg-blue-50 dark:bg-blue-900/20 p-5 rounded-xl border border-blue-100 dark:border-blue-800">
                    <div className="w-12 h-12 bg-blue-600 dark:bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-1">HIPAA Compliant</h3>
                      <p className="text-gray-600 dark:text-gray-300 text-sm">Your data is secure and private with enterprise-grade encryption</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 bg-green-50 dark:bg-green-900/20 p-5 rounded-xl border border-green-100 dark:border-green-800">
                    <div className="w-12 h-12 bg-green-600 dark:bg-green-500 rounded-lg flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-1">Verified Professionals</h3>
                      <p className="text-gray-600 dark:text-gray-300 text-sm">All doctors are certified, verified and regularly monitored</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 bg-yellow-50 dark:bg-yellow-900/20 p-5 rounded-xl border border-yellow-100 dark:border-yellow-800">
                    <div className="w-12 h-12 bg-yellow-500 dark:bg-yellow-600 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Star className="w-6 h-6 text-white fill-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-1">4.9 Average Rating</h3>
                      <p className="text-gray-600 dark:text-gray-300 text-sm">Highly rated by thousands of satisfied patients nationwide</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer - Matching About Page */}
        <footer className="bg-gray-900 text-gray-300 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-4 gap-8 mb-8">
              {/* About CURA */}
              <div>
                <Link href="/about" className="flex items-center gap-3 mb-4 hover:opacity-80 transition-opacity">
                  <Image src="/logo.png" alt="CURA Logo" width={32} height={32} className="object-contain" />
                  <span className="text-xl font-bold text-white">CURA</span>
                </Link>
                <p className="text-sm text-gray-400 leading-relaxed">
                  Empowering healthcare providers with seamless digital solutions for better patient care and clinic management.
                </p>
              </div>

              {/* Quick Links */}
              <div>
                <h3 className="font-semibold text-white mb-4">Quick Links</h3>
                <ul className="space-y-2 text-sm">
                  <li><a href="/doctors" className="hover:text-blue-400 transition-colors">Find Doctors</a></li>
                  <li><a href="#" className="hover:text-blue-400 transition-colors">Book Appointment</a></li>
                  <li><a href="/about" className="hover:text-blue-400 transition-colors">About Us</a></li>
                  <li><a href="#" className="hover:text-blue-400 transition-colors">Contact</a></li>
                </ul>
              </div>

              {/* Services */}
              <div>
                <h3 className="font-semibold text-white mb-4">Services</h3>
                <ul className="space-y-2 text-sm">
                  <li><a href="#" className="hover:text-blue-400 transition-colors">Patient Management</a></li>
                  <li><a href="#" className="hover:text-blue-400 transition-colors">Appointment Booking</a></li>
                  <li><a href="#" className="hover:text-blue-400 transition-colors">Consultations</a></li>
                  <li><a href="#" className="hover:text-blue-400 transition-colors">Reminders</a></li>
                </ul>
              </div>

              {/* Contact */}
              <div>
                <h3 className="font-semibold text-white mb-4">Contact Us</h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <span>📧</span>
                    <span>support@cura.health</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span>📞</span>
                    <span>+91 98765 43210</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span>💬</span>
                    <span>WhatsApp Support</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="border-t border-gray-800 pt-8 text-center text-sm text-gray-500">
              <p>© {new Date().getFullYear()} CURA. All rights reserved. | Privacy Policy | Terms of Service</p>
            </div>
          </div>
        </footer>
      </div>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-green-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading doctors...</p>
        </div>
      </div>
    }>
      <DoctorsContent />
    </Suspense>
  );
}
