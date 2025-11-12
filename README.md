# ClinicConnect - Clinic Management Dashboard

A modern, secure, role-based clinic management system built with Next.js, Supabase, and TailwindCSS.

## 🚀 Features

- **Role-Based Access Control**: Super Admin, Doctor Admin, Receptionist, and Patient roles
- **Authentication**: Email/Password and Google SSO via Supabase Auth
- **Patient Management**: Complete patient records and information
- **Appointment Booking**: Schedule and manage appointments
- **Consultations**: Doctor notes, diagnosis, and prescriptions
- **Reminders**: Automated appointment reminders
- **Transactions**: Billing and payment tracking
- **Settings**: Organization and staff management (Super Admin only)
- **Responsive Design**: Works on desktop and mobile devices

## 📋 Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier works)
- Git installed

## 🛠️ Setup Instructions

### 1. Supabase Configuration

1. Create a new project at [supabase.com](https://supabase.com)
2. Copy your project URL and anon key from Settings > API
3. Update `.env.local` with your credentials

### 2. Database Setup

Run this SQL in your Supabase SQL Editor:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Staff accounts table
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

-- Patients table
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

-- Enable Row Level Security
ALTER TABLE staff_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
```

### 3. Enable Google OAuth

1. In Supabase: Authentication > Providers > Enable Google
2. Add redirect URL: `http://localhost:3000/auth/callback`

### 4. Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 👤 Creating Super Admin

1. Sign up at `/signup` first
2. In Supabase SQL Editor:

```sql
INSERT INTO staff_accounts (user_id, org_id, role, full_name, email)
VALUES ('YOUR_USER_ID', uuid_generate_v4(), 'super_admin', 'Your Name', 'your@email.com');
```

## 🎨 User Roles

| Role | Access Level |
|------|-------------|
| **Super Admin** | Full access to all features |
| **Doctor Admin** | All except Settings |
| **Receptionist** | Patients, Bookings, Reminders |
| **Patient** | Dashboard only |

## 📁 Project Structure

```
app/
├── dashboard/          # Protected dashboard pages
├── login/             # Login page
├── signup/            # Patient registration
├── forgot-password/   # Password reset
components/            # Reusable components
lib/                   # Utilities & Supabase config
store/                 # State management
```

## 🚀 Deploy to Vercel

1. Push to GitHub
2. Import to Vercel
3. Add environment variables
4. Update Supabase redirect URL to your Vercel domain

## 🔧 Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

## 📚 Tech Stack

- Next.js 15 (App Router)
- Supabase (Auth & Database)
- Tailwind CSS
- Zustand (State)
- Recharts (Charts)
- Lucide React (Icons)

## 📄 License

MIT License - Free to use for personal and commercial projects.

---

**Built with ❤️ for clinic management**
