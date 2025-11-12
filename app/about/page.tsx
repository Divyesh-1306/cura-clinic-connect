'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Activity, Users, Calendar, Bell, Heart, Shield, Zap, TrendingUp } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useEffect, useState } from 'react';
import ThemeToggle from '@/components/ThemeToggle';

export default function AboutPage() {
  const { user, checkAuth } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      await checkAuth();
      setIsLoading(false);
    };
    initAuth();
  }, [checkAuth]);

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.email === 'divyesh@apexmeridian.xyz' || user.role === 'super_admin') {
      return '/dashboard';
    }
    if (user.role === 'doctor') {
      return '/subscription';
    }
    return '/doctors';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Navigation */}
      <nav className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/about" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <Image src="/logo.png" alt="CURA Logo" width={40} height={40} className="object-contain" />
              <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">CURA</span>
            </Link>
            <div className="flex items-center gap-6">
              <ThemeToggle />
              <Link href="/about" className="text-blue-600 dark:text-blue-400 font-semibold hover:text-blue-700 dark:hover:text-blue-300 transition-colors">
                About
              </Link>
              {!isLoading && user ? (
                <>
                  <Link href={getDashboardLink()} className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 font-medium transition-colors">
                    {user.role === 'super_admin' || user.email === 'divyesh@apexmeridian.xyz' ? 'Dashboard' : user.role === 'doctor' ? 'Subscription' : 'Find Doctors'}
                  </Link>
                  <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                    <div className="w-8 h-8 bg-blue-600 dark:bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">{user.email?.[0].toUpperCase()}</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{user.email}</span>
                  </div>
                </>
              ) : (
                <>
                  <Link href="/login" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 font-medium transition-colors">
                    Login
                  </Link>
                  <Link
                    href="/signup"
                    className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-2 rounded-lg font-semibold transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                  >
                    Sign Up for Free
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div>
              <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 tracking-wider uppercase mb-4">
                ABOUT US
              </p>
              <h1 className="text-5xl font-bold text-gray-900 dark:text-gray-100 leading-tight mb-6">
                Helping healthcare{' '}
                <span className="text-green-600 dark:text-green-400">succeed</span> through the power of{' '}
                <span className="text-blue-600 dark:text-blue-400">technology</span>.
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-8">
                Digital transformation is the future of healthcare management. CURA uses 
                cutting-edge technology to revolutionize how clinics operate and connect with 
                patients. We help healthcare providers of all sizes streamline their operations, 
                enhance patient experiences, and deliver better care.
              </p>
              <Link
                href="/signup"
                className="inline-block bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 shadow-lg hover:shadow-2xl transform hover:-translate-y-1"
              >
                Sign Up for Free
              </Link>
            </div>

            {/* Right Image/Illustration */}
            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl transform hover:scale-105 transition-all duration-500">
                <Image 
                  src="/cura-2.png" 
                  alt="CURA Healthcare Platform" 
                  width={600} 
                  height={600} 
                  className="object-cover w-full h-full"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left Side - Feature Cards */}
            <div className="space-y-6">
              <div className="group bg-white dark:bg-gray-900 p-8 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                  <Calendar className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  Smart Scheduling
                </h3>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                  Intelligent appointment management that reduces no-shows and maximizes 
                  clinic efficiency with automated reminders and real-time availability.
                </p>
              </div>

              <div className="group bg-white dark:bg-gray-900 p-8 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-green-400 dark:hover:border-green-500 hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1">
                <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                  <Users className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-3 group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
                  Patient-Centered Care
                </h3>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                  Complete patient profiles, medical history tracking, and personalized 
                  communication tools that enhance the quality of care delivery.
                </p>
              </div>

              <div className="group bg-white dark:bg-gray-900 p-8 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-purple-400 dark:hover:border-purple-500 hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1">
                <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                  <Bell className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-3 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                  Automated Workflows
                </h3>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                  Streamline operations with automated reminders, notifications, and 
                  follow-ups that save time and improve patient engagement.
                </p>
              </div>
            </div>

            {/* Right Content */}
            <div>
              <h2 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-6 leading-tight">
                Manage appointments and connect with patients seamlessly
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-6">
                CURA is built for healthcare professionals. Our platform goes beyond 
                just appointment scheduling. Connect with patients through personalized 
                experiences, explore analytical insights about your practice, and make 
                data-driven decisions to grow your clinic.
              </p>
              <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-8">
                From small private practices to large multi-specialty clinics, our scalable 
                solution adapts to your unique needs. Join thousands of healthcare providers 
                who trust CURA to manage their daily operations efficiently.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start gap-4 p-5 bg-gradient-to-r from-blue-50 dark:from-blue-900/20 to-transparent rounded-xl border border-blue-100 dark:border-blue-800 hover:border-blue-300 dark:hover:border-blue-600 transition-all duration-300 group">
                  <div className="w-12 h-12 bg-blue-600 dark:bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                    <Activity className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-gray-100 mb-1">Enterprise-Grade Platform</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Scalable infrastructure designed for clinics of all sizes</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 p-5 bg-gradient-to-r from-green-50 dark:from-green-900/20 to-transparent rounded-xl border border-green-100 dark:border-green-800 hover:border-green-300 dark:hover:border-green-600 transition-all duration-300 group">
                  <div className="w-12 h-12 bg-green-600 dark:bg-green-500 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-gray-100 mb-1">HIPAA Compliant</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Full compliance with healthcare data protection standards</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 p-5 bg-gradient-to-r from-purple-50 dark:from-purple-900/20 to-transparent rounded-xl border border-purple-100 dark:border-purple-800 hover:border-purple-300 dark:hover:border-purple-600 transition-all duration-300 group">
                  <div className="w-12 h-12 bg-purple-600 dark:bg-purple-500 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-gray-100 mb-1">Data-Driven Insights</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Advanced analytics to optimize your practice performance</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Our Core Values
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              The principles that guide everything we do at CURA
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="group bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 text-center border border-gray-100 dark:border-gray-700 hover:border-blue-200 dark:hover:border-blue-600 cursor-pointer transform hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <Heart className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">Patient First</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                Every feature we build prioritizes improving patient care and experience.
              </p>
            </div>

            <div className="group bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 text-center border border-gray-100 dark:border-gray-700 hover:border-green-200 dark:hover:border-green-600 cursor-pointer transform hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3 group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">Security</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                HIPAA-compliant infrastructure with enterprise-grade data protection.
              </p>
            </div>

            <div className="group bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 text-center border border-gray-100 dark:border-gray-700 hover:border-purple-200 dark:hover:border-purple-600 cursor-pointer transform hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">Innovation</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                Continuously evolving with cutting-edge technology and best practices.
              </p>
            </div>

            <div className="group bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 text-center border border-gray-100 dark:border-gray-700 hover:border-orange-200 dark:hover:border-orange-600 cursor-pointer transform hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">Growth</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                Empowering clinics to scale and grow with powerful analytics and insights.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-green-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Transform Your Clinic?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of healthcare providers who trust CURA for their practice management.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup"
              className="bg-white text-blue-600 hover:bg-gray-50 px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 shadow-lg hover:shadow-2xl transform hover:-translate-y-1"
            >
              Start Free Trial
            </Link>
            <Link
              href="/login"
              className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-blue-600 px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 transform hover:-translate-y-1"
            >
              Login
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <Link href="/about" className="flex items-center gap-3 mb-4 hover:opacity-80 transition-opacity">
                <Image src="/logo.png" alt="CURA Logo" width={32} height={32} className="object-contain" />
                <span className="text-xl font-bold text-white">CURA</span>
              </Link>
              <p className="text-sm text-gray-400">
                Modern clinic management solution for healthcare professionals.
              </p>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link href="/about" className="hover:text-white transition-colors">About</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Pricing</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="#" className="hover:text-white transition-colors">Help Center</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Contact Us</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Careers</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Blog</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2025 CURA. All rights reserved. Built with ❤️ for healthcare professionals.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
