import { create } from 'zustand';
import { supabase, UserRole, StaffAccount } from '@/lib/supabase';

interface User {
  id: string;
  email: string;
  role: UserRole;
  fullName?: string;
  orgId?: string;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  checkAuth: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  setUser: (user) => set({ user, loading: false }),
  setLoading: (loading) => set({ loading }),
  checkAuth: async () => {
    try {
      set({ loading: true });
      const { data: { user: authUser } } = await supabase.auth.getUser();
      
      if (!authUser) {
        set({ user: null, loading: false });
        return;
      }

      // Check if user is staff
      const { data: staffAccount } = await supabase
        .from('staff_accounts')
        .select('*')
        .eq('user_id', authUser.id)
        .maybeSingle();

      // Check if user is super admin by email
      if (authUser.email === 'divyesh@apexmeridian.xyz') {
        set({
          user: {
            id: authUser.id,
            email: authUser.email!,
            role: 'super_admin' as UserRole,
            fullName: 'Divyesh (Super Admin)',
          },
          loading: false,
        });
        return;
      }

      // Check if user is doctor by email (special case)
      if (authUser.email === 'jeyabalan1304@gmail.com') {
        set({
          user: {
            id: authUser.id,
            email: authUser.email!,
            role: 'doctor' as UserRole,
            fullName: 'Dr. Jeyabalan',
          },
          loading: false,
        });
        return;
      }

      // Check if user is in doctors table
      const { data: doctorAccount } = await supabase
        .from('doctors')
        .select('*')
        .eq('auth_user_id', authUser.id)
        .maybeSingle();

      if (doctorAccount) {
        set({
          user: {
            id: authUser.id,
            email: authUser.email!,
            role: 'doctor' as UserRole,
            fullName: doctorAccount.full_name,
          },
          loading: false,
        });
        return;
      }

      if (staffAccount) {
        set({
          user: {
            id: authUser.id,
            email: authUser.email!,
            role: staffAccount.role as UserRole,
            fullName: staffAccount.full_name,
            orgId: staffAccount.org_id,
          },
          loading: false,
        });
      } else {
        // Default to patient role
        set({
          user: {
            id: authUser.id,
            email: authUser.email!,
            role: 'patient',
          },
          loading: false,
        });
      }
    } catch (error) {
      console.error('Error checking auth:', error);
      set({ user: null, loading: false });
    }
  },
  logout: async () => {
    try {
      // Clear remember me preference
      localStorage.removeItem('cura-remember-me');
      // Clear user state first
      set({ user: null, loading: false });
      // Sign out from Supabase
      await supabase.auth.signOut();
      // Force redirect to login page
      if (typeof window !== 'undefined') {
        window.location.replace('/login');
      }
    } catch (error) {
      console.error('Error during logout:', error);
      // Still clear local state and redirect even if server logout fails
      set({ user: null, loading: false });
      if (typeof window !== 'undefined') {
        window.location.replace('/login');
      }
    }
  },
}));
