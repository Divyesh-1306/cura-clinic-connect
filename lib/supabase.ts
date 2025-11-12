import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabaseInstance: SupabaseClient | null = null;

function getSupabaseClient() {
  if (supabaseInstance) {
    return supabaseInstance;
  }

  // Use dummy values for build time if not available
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://example.supabase.co';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV4YW1wbGUiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTY0MTc2OTIwMCwiZXhwIjoxOTU3MzQ1MjAwfQ.dc_s3kw6lH0XG1KqvHNVqFDaJ_cJqVpBBqQz_6e0r7s';

  supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: 'cura-auth-token',
      flowType: 'pkce',
    },
  });
  return supabaseInstance;
}

export const supabase = getSupabaseClient();

export type UserRole = 'super_admin' | 'doctor_admin' | 'receptionist' | 'patient' | 'doctor';

export interface StaffAccount {
  id: string;
  user_id: string;
  org_id: string;
  role: UserRole;
  full_name: string;
  email: string;
}

export interface Patient {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  date_of_birth?: string;
  gender?: string;
  address?: string;
}
