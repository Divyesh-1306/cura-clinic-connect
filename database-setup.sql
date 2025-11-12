-- ========================================
-- ClinicConnect Database Setup Script
-- ========================================
-- Run this entire script in Supabase SQL Editor
-- This will create all necessary tables and RLS policies

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ========================================
-- DROP EXISTING TABLES (if you want to start fresh)
-- ========================================
-- Uncomment these lines if you want to reset the database
-- DROP TABLE IF EXISTS transactions CASCADE;
-- DROP TABLE IF EXISTS consultations CASCADE;
-- DROP TABLE IF EXISTS bookings CASCADE;
-- DROP TABLE IF EXISTS patients CASCADE;
-- DROP TABLE IF EXISTS staff_accounts CASCADE;

-- ========================================
-- CREATE TABLES
-- ========================================

-- Staff Accounts Table (Doctors, Receptionists, Super Admin)
CREATE TABLE IF NOT EXISTS staff_accounts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  org_id UUID NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'doctor_admin', 'receptionist')),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Patients Table
CREATE TABLE IF NOT EXISTS patients (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  date_of_birth DATE,
  gender TEXT CHECK (gender IN ('male', 'female', 'other')),
  address TEXT,
  medical_history TEXT,
  allergies TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bookings/Appointments Table
CREATE TABLE IF NOT EXISTS bookings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  doctor_id UUID REFERENCES staff_accounts(id) ON DELETE SET NULL,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  duration_minutes INTEGER DEFAULT 30,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled', 'no-show')),
  notes TEXT,
  reminder_sent BOOLEAN DEFAULT false,
  created_by UUID REFERENCES staff_accounts(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(doctor_id, appointment_date, appointment_time)
);

-- Consultations Table (Medical Records)
CREATE TABLE IF NOT EXISTS consultations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  doctor_id UUID REFERENCES staff_accounts(id) ON DELETE SET NULL NOT NULL,
  chief_complaint TEXT,
  diagnosis TEXT,
  prescription TEXT,
  treatment_plan TEXT,
  notes TEXT,
  follow_up_date DATE,
  consultation_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Transactions Table (Billing & Payments)
CREATE TABLE IF NOT EXISTS transactions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  consultation_id UUID REFERENCES consultations(id) ON DELETE SET NULL,
  service_type TEXT NOT NULL,
  description TEXT,
  amount DECIMAL(10,2) NOT NULL CHECK (amount >= 0),
  discount DECIMAL(10,2) DEFAULT 0 CHECK (discount >= 0),
  tax DECIMAL(10,2) DEFAULT 0 CHECK (tax >= 0),
  total_amount DECIMAL(10,2) GENERATED ALWAYS AS (amount - discount + tax) STORED,
  payment_method TEXT CHECK (payment_method IN ('cash', 'card', 'insurance', 'online', 'other')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'partially_paid', 'cancelled', 'refunded')),
  payment_date TIMESTAMP WITH TIME ZONE,
  processed_by UUID REFERENCES staff_accounts(id) ON DELETE SET NULL,
  transaction_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================
-- CREATE INDEXES for better performance
-- ========================================

CREATE INDEX IF NOT EXISTS idx_staff_accounts_user_id ON staff_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_staff_accounts_email ON staff_accounts(email);
CREATE INDEX IF NOT EXISTS idx_staff_accounts_org_id ON staff_accounts(org_id);

CREATE INDEX IF NOT EXISTS idx_patients_user_id ON patients(user_id);
CREATE INDEX IF NOT EXISTS idx_patients_email ON patients(email);

CREATE INDEX IF NOT EXISTS idx_bookings_patient_id ON bookings(patient_id);
CREATE INDEX IF NOT EXISTS idx_bookings_doctor_id ON bookings(doctor_id);
CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(appointment_date);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);

CREATE INDEX IF NOT EXISTS idx_consultations_patient_id ON consultations(patient_id);
CREATE INDEX IF NOT EXISTS idx_consultations_doctor_id ON consultations(doctor_id);
CREATE INDEX IF NOT EXISTS idx_consultations_booking_id ON consultations(booking_id);

CREATE INDEX IF NOT EXISTS idx_transactions_patient_id ON transactions(patient_id);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);

-- ========================================
-- ENABLE ROW LEVEL SECURITY
-- ========================================

ALTER TABLE staff_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE consultations ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- ========================================
-- DROP EXISTING POLICIES (if recreating)
-- ========================================

DROP POLICY IF EXISTS "staff_view_own" ON staff_accounts;
DROP POLICY IF EXISTS "patients_view_own" ON patients;
DROP POLICY IF EXISTS "patients_insert_own" ON patients;
DROP POLICY IF EXISTS "bookings_select_all" ON bookings;
DROP POLICY IF EXISTS "bookings_insert_all" ON bookings;
DROP POLICY IF EXISTS "consultations_select_all" ON consultations;
DROP POLICY IF EXISTS "consultations_insert_all" ON consultations;
DROP POLICY IF EXISTS "transactions_select_all" ON transactions;

-- ========================================
-- ROW LEVEL SECURITY POLICIES
-- ========================================

-- Staff Accounts Policies
CREATE POLICY "staff_view_own" 
  ON staff_accounts FOR SELECT 
  USING (auth.uid() = user_id);

-- Patients Policies
CREATE POLICY "patients_view_own" 
  ON patients FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "patients_insert_own" 
  ON patients FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "patients_update_own" 
  ON patients FOR UPDATE 
  USING (auth.uid() = user_id);

-- Bookings Policies (accessible to all authenticated users)
CREATE POLICY "bookings_select_all" 
  ON bookings FOR SELECT 
  USING (auth.role() = 'authenticated');

CREATE POLICY "bookings_insert_all" 
  ON bookings FOR INSERT 
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "bookings_update_all" 
  ON bookings FOR UPDATE 
  USING (auth.role() = 'authenticated');

-- Consultations Policies
CREATE POLICY "consultations_select_all" 
  ON consultations FOR SELECT 
  USING (auth.role() = 'authenticated');

CREATE POLICY "consultations_insert_all" 
  ON consultations FOR INSERT 
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "consultations_update_all" 
  ON consultations FOR UPDATE 
  USING (auth.role() = 'authenticated');

-- Transactions Policies
CREATE POLICY "transactions_select_all" 
  ON transactions FOR SELECT 
  USING (auth.role() = 'authenticated');

CREATE POLICY "transactions_insert_all" 
  ON transactions FOR INSERT 
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "transactions_update_all" 
  ON transactions FOR UPDATE 
  USING (auth.role() = 'authenticated');

-- ========================================
-- CREATE UPDATED_AT TRIGGER FUNCTION
-- ========================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- CREATE TRIGGERS FOR UPDATED_AT
-- ========================================

DROP TRIGGER IF EXISTS update_staff_accounts_updated_at ON staff_accounts;
CREATE TRIGGER update_staff_accounts_updated_at
    BEFORE UPDATE ON staff_accounts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_patients_updated_at ON patients;
CREATE TRIGGER update_patients_updated_at
    BEFORE UPDATE ON patients
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_bookings_updated_at ON bookings;
CREATE TRIGGER update_bookings_updated_at
    BEFORE UPDATE ON bookings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_consultations_updated_at ON consultations;
CREATE TRIGGER update_consultations_updated_at
    BEFORE UPDATE ON consultations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_transactions_updated_at ON transactions;
CREATE TRIGGER update_transactions_updated_at
    BEFORE UPDATE ON transactions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- SUCCESS MESSAGE
-- ========================================

DO $$
BEGIN
    RAISE NOTICE '✅ Database setup complete!';
    RAISE NOTICE '✅ All tables created successfully';
    RAISE NOTICE '✅ RLS policies enabled';
    RAISE NOTICE '✅ Indexes created';
    RAISE NOTICE '✅ Triggers set up';
    RAISE NOTICE '';
    RAISE NOTICE '📝 Next steps:';
    RAISE NOTICE '   1. Go to Table Editor to verify tables';
    RAISE NOTICE '   2. Create your first user via signup';
    RAISE NOTICE '   3. Add user to staff_accounts for admin access';
END$$;
