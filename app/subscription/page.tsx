'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/lib/supabase';
import { Check, Crown, Zap, Star, Shield, LogOut, User, Calendar, TrendingUp, CheckCircle2 } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';

interface SubscriptionPlan {
  id: string;
  name: string;
  duration: string;
  price: number;
  originalPrice: number;
  discount: string;
  popular?: boolean;
  features: string[];
  color: string;
}

function SubscriptionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, checkAuth, logout } = useAuthStore();
  const [selectedPlan, setSelectedPlan] = useState<string>('3-months');
  const [showWelcome, setShowWelcome] = useState(false);

  // Check auth on mount
  useEffect(() => {
    if (!user && !loading) {
      checkAuth();
    }
  }, [user, loading, checkAuth]);

  useEffect(() => {
    if (searchParams.get('new') === 'true') {
      setShowWelcome(true);
    }
  }, [searchParams]);

  const plans: SubscriptionPlan[] = [
    {
      id: 'monthly',
      name: 'Monthly',
      duration: '1 Month',
      price: 2999,
      originalPrice: 3999,
      discount: '25% OFF',
      features: [
        'Unlimited Patient Records',
        'Appointment Scheduling',
        'Basic Analytics',
        'Email Support',
        'Mobile App Access',
        'Standard Templates'
      ],
      color: 'from-blue-500 to-blue-600'
    },
    {
      id: '3-months',
      name: 'Quarterly',
      duration: '3 Months',
      price: 7499,
      originalPrice: 11997,
      discount: '37% OFF',
      popular: true,
      features: [
        'All Monthly Features',
        'Advanced Analytics',
        'Priority Email Support',
        'Custom Branding',
        'Payment Integration',
        'Automated Reminders',
        'Prescription Templates',
        'WhatsApp Integration'
      ],
      color: 'from-green-500 to-green-600'
    },
    {
      id: '6-months',
      name: 'Half-Yearly',
      duration: '6 Months',
      price: 13499,
      originalPrice: 23994,
      discount: '44% OFF',
      features: [
        'All Quarterly Features',
        'Dedicated Account Manager',
        'Phone Support',
        'API Access',
        'Multi-Location Support',
        'Staff Management',
        'Inventory Management',
        'Advanced Reports'
      ],
      color: 'from-purple-500 to-purple-600'
    },
    {
      id: '1-year',
      name: 'Annual',
      duration: '1 Year',
      price: 23999,
      originalPrice: 47988,
      discount: '50% OFF',
      features: [
        'All Half-Yearly Features',
        '24/7 Priority Support',
        'Custom Integrations',
        'Unlimited Locations',
        'White Label Option',
        'Advanced Security',
        'Data Export',
        'Training Sessions',
        'Free Upgrades'
      ],
      color: 'from-orange-500 to-red-600'
    }
  ];

  const handleLogout = async () => {
    await logout();
    // Redirect is handled by the logout function in auth store
  };

  const handleSubscribe = async (planId: string) => {
    const plan = plans.find(p => p.id === planId);
    if (!plan || !user) return;

    try {
      // Create Razorpay order
      const orderResponse = await fetch('/api/payment/razorpay-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: plan.price,
          currency: 'INR',
          notes: {
            type: 'subscription',
            planId: planId,
            planName: plan.name,
            userId: user.id,
            userEmail: user.email,
            userName: user.fullName,
          },
        }),
      });

      if (!orderResponse.ok) {
        throw new Error('Failed to create order');
      }

      const order = await orderResponse.json();

      // Load Razorpay script
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);

      script.onload = () => {
        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          amount: order.amount,
          currency: order.currency,
          name: 'CURA Healthcare',
          description: `${plan.name} Subscription - ${plan.duration}`,
          order_id: order.id,
          prefill: {
            name: user.fullName || '',
            email: user.email || '',
          },
          theme: {
            color: '#3B82F6',
          },
          handler: async function (response: any) {
            // Payment successful
            try {
              // Update doctor's subscription status
              await supabase
                .from('doctors')
                .update({
                  subscription_plan: planId,
                  subscription_amount: plan.price,
                  subscription_status: 'active',
                  subscribed_at: new Date().toISOString(),
                  payment_id: response.razorpay_payment_id,
                  order_id: response.razorpay_order_id,
                })
                .eq('auth_user_id', user.id);

              // Send email notification to super admin
              await fetch('/api/send-admin-notification', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  type: 'doctor_subscribed',
                  doctorName: user.fullName,
                  doctorEmail: user.email,
                  planName: plan.name,
                  planAmount: plan.price,
                  paymentId: response.razorpay_payment_id,
                }),
              });

              // Create notification in database
              await supabase.from('admin_notifications').insert({
                type: 'doctor_subscribed',
                title: 'Doctor Subscription Activated',
                message: `${user.fullName} has subscribed to ${plan.name} plan (₹${plan.price.toLocaleString('en-IN')}). Payment ID: ${response.razorpay_payment_id}. Please review and approve as doctor_admin.`,
                doctor_id: user.id,
                doctor_email: user.email,
                subscription_plan: planId,
                payment_id: response.razorpay_payment_id,
                read: false,
                created_at: new Date().toISOString(),
              });

              // Show success message
              alert(`✅ Payment Successful!\n\nYou've subscribed to ${plan.name} plan for ₹${plan.price.toLocaleString('en-IN')}.\n\nPayment ID: ${response.razorpay_payment_id}\n\nOur admin team will review your credentials and activate your doctor account within 24 hours. You'll receive an email once approved.`);
              
              router.push('/subscription?success=true');
            } catch (error) {
              console.error('Post-payment error:', error);
              alert('Payment successful but failed to update subscription. Please contact support.');
            }
          },
          modal: {
            ondismiss: function () {
              alert('Payment cancelled. Please try again when ready.');
            },
          },
        };

        const razorpay = new (window as any).Razorpay(options);
        razorpay.open();
      };

      script.onerror = () => {
        alert('Failed to load payment gateway. Please try again.');
      };
    } catch (error) {
      console.error('Subscription error:', error);
      alert('Failed to initiate payment. Please try again.');
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-green-50 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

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
            <div className="flex items-center gap-4">
              <ThemeToggle />
              <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-blue-100 to-green-100 dark:from-blue-900/30 dark:to-green-900/30 rounded-lg">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-green-600 rounded-full flex items-center justify-center shadow-md">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-bold text-gray-900 dark:text-gray-100">{user.fullName || 'Doctor'}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{user.email}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span className="font-semibold">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Welcome Banner for New Doctors */}
      {showWelcome && (
        <div className="bg-gradient-to-r from-green-500 to-blue-600 text-white py-4 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg">Welcome to CURA! 🎉</h3>
                <p className="text-blue-50">Your doctor account has been created. Choose a subscription plan below to get started.</p>
              </div>
            </div>
            <button
              onClick={() => setShowWelcome(false)}
              className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-green-600 text-white">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-4">
            <Crown className="w-5 h-5" />
            <span className="font-semibold">Welcome, {user.fullName}</span>
          </div>
          <h1 className="text-5xl font-bold mb-4">
            Choose Your Perfect Plan
          </h1>
          <p className="text-xl text-blue-100 max-w-3xl mx-auto">
            Start managing your clinic efficiently with CURA. Select a plan that fits your needs and budget.
          </p>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-8 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl mb-2">
                <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">5000+</p>
              <p className="text-gray-600 dark:text-gray-400">Happy Doctors</p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl mb-2">
                <Calendar className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">1M+</p>
              <p className="text-gray-600 dark:text-gray-400">Appointments</p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl mb-2">
                <Star className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">4.9/5</p>
              <p className="text-gray-600 dark:text-gray-400">Rating</p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-xl mb-2">
                <Shield className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">100%</p>
              <p className="text-gray-600 dark:text-gray-400">Secure</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Plans */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">
              All prices in Indian Rupees (₹). No hidden fees. Cancel anytime.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg border-2 transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 ${
                  plan.popular ? 'border-green-500 scale-105' : 'border-gray-200 dark:border-gray-700'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <div className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-1 rounded-full text-sm font-bold shadow-lg flex items-center gap-1">
                      <Star className="w-4 h-4 fill-current" />
                      MOST POPULAR
                    </div>
                  </div>
                )}

                <div className={`bg-gradient-to-r ${plan.color} p-6 rounded-t-2xl text-white`}>
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <p className="text-white/80 mb-4">{plan.duration}</p>
                  <div className="mb-2">
                    <span className="text-5xl font-bold">₹{plan.price.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-white/70 line-through text-sm">₹{plan.originalPrice.toLocaleString('en-IN')}</span>
                    <span className="bg-white/20 backdrop-blur-sm px-2 py-1 rounded-lg text-sm font-bold">
                      {plan.discount}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <button
                    onClick={() => handleSubscribe(plan.id)}
                    className={`w-full bg-gradient-to-r ${plan.color} hover:opacity-90 text-white font-bold py-3 rounded-xl transition-all duration-300 shadow-md hover:shadow-lg mb-6`}
                  >
                    Subscribe Now
                  </button>

                  <div className="space-y-3">
                    {plan.features.map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <Check className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700 dark:text-gray-300 text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Money Back Guarantee */}
          <div className="mt-12 bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900/30 dark:to-green-900/30 rounded-2xl p-8 text-center border-2 border-blue-200 dark:border-blue-800">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-green-600 rounded-full mb-4">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">30-Day Money-Back Guarantee</h3>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Try CURA risk-free. If you're not completely satisfied within the first 30 days, we'll refund your money. No questions asked.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-gray-900 dark:text-gray-100 text-center mb-12">
            Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6">
              <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-2">Can I switch plans later?</h3>
              <p className="text-gray-600 dark:text-gray-400">Yes, you can upgrade or downgrade your plan at any time. Changes will be reflected in your next billing cycle.</p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6">
              <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-2">What payment methods do you accept?</h3>
              <p className="text-gray-600 dark:text-gray-400">We accept all major credit/debit cards, UPI, net banking, and digital wallets through Razorpay.</p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6">
              <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-2">Is my data secure?</h3>
              <p className="text-gray-600 dark:text-gray-400">Absolutely! We use bank-grade encryption and comply with all healthcare data protection regulations.</p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6">
              <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-2">Can I cancel my subscription?</h3>
              <p className="text-gray-600 dark:text-gray-400">Yes, you can cancel anytime. Your access will continue until the end of your billing period.</p>
            </div>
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
              <p className="text-sm text-gray-400 leading-relaxed">
                Empowering healthcare providers with seamless digital solutions.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-4">Support</h3>
              <ul className="space-y-2 text-sm">
                <li><Link href="#" className="hover:text-blue-400 transition-colors">Help Center</Link></li>
                <li><Link href="#" className="hover:text-blue-400 transition-colors">Contact Us</Link></li>
                <li><Link href="#" className="hover:text-blue-400 transition-colors">Documentation</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-4">Company</h3>
              <ul className="space-y-2 text-sm">
                <li><Link href="/about" className="hover:text-blue-400 transition-colors">About Us</Link></li>
                <li><Link href="#" className="hover:text-blue-400 transition-colors">Careers</Link></li>
                <li><Link href="#" className="hover:text-blue-400 transition-colors">Blog</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-4">Contact</h3>
              <ul className="space-y-2 text-sm">
                <li>📧 support@cura.health</li>
                <li>📞 +91 98765 43210</li>
                <li>💬 WhatsApp Support</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm text-gray-500">
            <p>© {new Date().getFullYear()} CURA. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function SubscriptionPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-green-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading subscription plans...</p>
        </div>
      </div>
    }>
      <SubscriptionContent />
    </Suspense>
  );
}
