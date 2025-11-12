'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  Stethoscope, 
  MessageSquare, 
  CreditCard, 
  Settings,
  LogOut,
  UserCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface MenuItem {
  name: string;
  href: string;
  icon: React.ElementType;
  roles: string[];
}

const menuItems: MenuItem[] = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['super_admin', 'doctor_admin', 'receptionist'] },
  { name: 'Find Doctors', href: '/doctors', icon: UserCircle, roles: ['patient'] },
  { name: 'Patients', href: '/dashboard/patients', icon: Users, roles: ['super_admin', 'doctor_admin'] },
  { name: 'Bookings', href: '/dashboard/bookings', icon: Calendar, roles: ['super_admin', 'doctor_admin'] },
  { name: 'Consultations', href: '/dashboard/consultations', icon: Stethoscope, roles: ['super_admin', 'doctor_admin'] },
  { name: 'Reminders', href: '/dashboard/reminders', icon: MessageSquare, roles: ['super_admin', 'doctor_admin'] },
  { name: 'Transactions', href: '/dashboard/transactions', icon: CreditCard, roles: ['super_admin', 'doctor_admin'] },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings, roles: ['super_admin'] },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  // Filter menu items based on role - super admin sees all EXCEPT "Find Doctors"
  const filteredMenuItems = (user?.role === 'super_admin' || user?.email === 'divyesh@apexmeridian.xyz')
    ? menuItems.filter(item => item.name !== 'Find Doctors')
    : menuItems.filter(item => item.roles.includes(user?.role || ''));

  const handleLogout = async () => {
    await logout();
    // Redirect is handled by the logout function in auth store
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800">
      <Link href="/about" className="flex items-center justify-center gap-2 h-16 border-b border-gray-200 dark:border-gray-800 px-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
        <Image src="/logo.png" alt="CURA Logo" width={32} height={32} className="object-contain" />
        <h1 className="text-xl font-bold text-blue-600 dark:text-blue-400">CURA</h1>
      </Link>
      
      <nav className="flex-1 overflow-y-auto p-4 space-y-2">
        {filteredMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200',
                isActive 
                  ? 'bg-blue-600 dark:bg-blue-500 text-white shadow-lg' 
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200 dark:border-gray-800">
        {(user?.role === 'super_admin' || user?.email === 'divyesh@apexmeridian.xyz') && (
          <div className="mb-3 px-4 py-3 bg-gradient-to-r from-yellow-400 to-orange-400 dark:from-yellow-500 dark:to-orange-500 rounded-xl">
            <div className="flex items-center gap-2">
              <span className="text-2xl">⚡</span>
              <div className="flex-1">
                <p className="text-xs font-bold text-yellow-900">SUPER ADMIN</p>
                <p className="text-xs text-yellow-800">Full Access</p>
              </div>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 rounded-xl transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}
