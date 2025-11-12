# 🚀 ClinicConnect Setup Guide

## Quick Start Checklist

- [ ] Create Supabase account and project
- [ ] Set up database tables
- [ ] Configure Google OAuth
- [ ] Update .env.local file
- [ ] Install dependencies
- [ ] Create Super Admin account
- [ ] Test login functionality

---

## Step 1: Supabase Project Setup

### 1.1 Create Account
1. Go to https://supabase.com
2. Sign up for a free account
3. Click "New Project"
4. Fill in:
   - **Project Name**: clinic-connect (or your choice)
   - **Database Password**: (Save this securely!)
   - **Region**: Choose closest to you
5. Wait for project to initialize (~2 minutes)

### 1.2 Get API Credentials
1. Go to **Settings** (gear icon) > **API**
2. Copy these values:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon/public key**: `eyJhb...` (long string)
3. Save these for Step 4

---

## Step 2: Database Setup

### 2.1 Access SQL Editor
1. Click **SQL Editor** in left sidebar
2. Click **New Query**

### 2.2 Run Database Script

Copy and paste this entire script, then click **Run**:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create staff_accounts table
CREATE TABLE staff_accounts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id UUID,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'doctor_admin', 'receptionist')),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create patients table
CREATE TABLE patients (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  date_of_birth DATE,
  gender TEXT,
  address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create bookings table
CREATE TABLE bookings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id UUID REFERENCES staff_accounts(id),
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  status TEXT DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create consultations table
CREATE TABLE consultations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id UUID REFERENCES staff_accounts(id),
  diagnosis TEXT,
  prescription TEXT,
  notes TEXT,
  consultation_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create transactions table
CREATE TABLE transactions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  service_type TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  status TEXT DEFAULT 'pending',
  transaction_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE staff_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE consultations ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for staff_accounts
CREATE POLICY "Users can view their own staff account" 
  ON staff_accounts FOR SELECT 
  USING (auth.uid() = user_id);

-- RLS Policies for patients
CREATE POLICY "Users can view their own patient record" 
  ON patients FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own patient record" 
  ON patients FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for bookings
CREATE POLICY "Users can view bookings" 
  ON bookings FOR SELECT 
  USING (true);

-- RLS Policies for consultations
CREATE POLICY "Users can view consultations" 
  ON consultations FOR SELECT 
  USING (true);

-- RLS Policies for transactions
CREATE POLICY "Users can view transactions" 
  ON transactions FOR SELECT 
  USING (true);
```

### 2.3 Verify Tables Created
1. Click **Table Editor** in left sidebar
2. You should see: `staff_accounts`, `patients`, `bookings`, `consultations`, `transactions`

---

## Step 3: Google OAuth Setup

### 3.1 Configure in Supabase
1. Go to **Authentication** > **Providers**
2. Find **Google** and toggle it **ON**
3. Keep this tab open - you'll need to add credentials

### 3.2 Get Google OAuth Credentials

#### Option A: Quick Setup (For Testing)
1. In Supabase, under Google provider, you'll see instructions
2. Supabase provides a development Google OAuth for testing
3. Use those credentials temporarily

#### Option B: Production Setup
1. Go to https://console.cloud.google.com
2. Create new project or select existing
3. Enable **Google+ API**
4. Go to **Credentials** > **Create Credentials** > **OAuth 2.0 Client ID**
5. Application type: **Web application**
6. Add **Authorized redirect URIs**:
   - `https://YOUR_PROJECT.supabase.co/auth/v1/callback`
   - `http://localhost:3000/auth/callback` (for local dev)
7. Copy **Client ID** and **Client Secret**
8. Paste into Supabase Google provider settings

### 3.3 Update Site URL
1. In Supabase: **Authentication** > **URL Configuration**
2. Set **Site URL**: `http://localhost:3000`
3. Add **Redirect URLs**:
   - `http://localhost:3000/auth/callback`

---

## Step 4: Configure Application

### 4.1 Update Environment Variables

1. Open `.env.local` in the project root
2. Replace with your actual values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

**⚠️ IMPORTANT**: Never commit this file to Git!

---

## Step 5: Install and Run

### 5.1 Install Dependencies

Open terminal in project folder:

```bash
npm install
```

Wait for all packages to install (~1-2 minutes)

### 5.2 Start Development Server

```bash
npm run dev
```

You should see:
```
- Local:        http://localhost:3000
```

### 5.3 Test Application

1. Open http://localhost:3000 in browser
2. You should see the landing page
3. Click "Get Started"

---

## Step 6: Create Super Admin Account

### 6.1 Sign Up First
1. Go to http://localhost:3000/signup
2. Fill the form (this creates a patient account first)
3. Use an email you can access
4. Remember your password!
5. Complete sign-up

### 6.2 Get Your User ID
1. Go back to Supabase
2. Click **Authentication** in sidebar
3. You'll see your new user listed
4. Click on the user
5. Copy the **UUID** (looks like: `123e4567-e89b-12d3-a456-426614174000`)

### 6.3 Promote to Super Admin

In Supabase SQL Editor, run:

```sql
INSERT INTO staff_accounts (user_id, org_id, role, full_name, email)
VALUES (
  'YOUR_USER_ID_HERE',  -- Replace with UUID from step 6.2
  uuid_generate_v4(),
  'super_admin',
  'Your Full Name',     -- Replace with your name
  'your@email.com'      -- Replace with your email
);
```

Click **Run**

### 6.4 Test Super Admin Access

1. Go to http://localhost:3000/login
2. Login with your credentials
3. You should see the full dashboard with all menu items
4. Try accessing **Settings** - only Super Admin can see this!

---

## Step 7: Create Additional Staff (Optional)

### 7.1 Create Doctor Account

1. Have the doctor sign up at `/signup`
2. Get their user_id from Supabase Authentication
3. Run in SQL Editor:

```sql
INSERT INTO staff_accounts (user_id, org_id, role, full_name, email)
VALUES (
  'DOCTOR_USER_ID_HERE',
  (SELECT org_id FROM staff_accounts WHERE role = 'super_admin' LIMIT 1),
  'doctor_admin',
  'Dr. John Smith',
  'doctor@clinic.com'
);
```

### 7.2 Create Receptionist Account

Same process, but use role `'receptionist'`

---

## ✅ Verification Checklist

Test these to ensure everything works:

- [ ] Landing page loads at http://localhost:3000
- [ ] Can navigate to Login page
- [ ] Can navigate to Sign Up page
- [ ] Sign up creates patient account
- [ ] Login works with email/password
- [ ] Google login button appears
- [ ] Super Admin sees all menu items
- [ ] Dashboard shows stats cards
- [ ] Can navigate between pages
- [ ] Logout works properly

---

## 🐛 Troubleshooting

### Error: "Invalid API credentials"
- **Solution**: Double-check `.env.local` has correct Supabase URL and key
- Restart dev server after changing `.env.local`

### Error: "relation does not exist"
- **Solution**: You didn't run the database SQL script
- Go back to Step 2 and run the full script

### Google Login doesn't work
- **Solution**: Check redirect URLs match exactly
- Make sure Google provider is enabled in Supabase

### Can't see Settings page
- **Solution**: You're not logged in as Super Admin
- Check Step 6.3 - you need to add your user to staff_accounts with super_admin role

### Page shows "Loading..." forever
- **Solution**: Check browser console for errors
- Verify Supabase credentials are correct
- Make sure you're connected to internet

---

## 🎉 Next Steps

Once everything is working:

1. **Customize**: Change colors, logo, clinic name
2. **Add Data**: Create test patients and bookings
3. **Test Roles**: Create doctor and receptionist accounts
4. **Deploy**: Push to Vercel when ready

---

## 📞 Support

- **Supabase Docs**: https://supabase.com/docs
- **Next.js Docs**: https://nextjs.org/docs
- **Project Issues**: Check the README.md

---

## 🔐 Security Reminders

- ✅ Never share your Supabase keys publicly
- ✅ Use strong passwords for all accounts
- ✅ Keep `.env.local` in `.gitignore`
- ✅ Enable 2FA on Supabase account
- ✅ Review RLS policies before production

---

**You're all set! 🚀 Welcome to ClinicConnect!**
