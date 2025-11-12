# ClinicConnect - Quick Reference

## 🔗 Important URLs

- **Landing Page**: http://localhost:3000
- **Login**: http://localhost:3000/login
- **Sign Up**: http://localhost:3000/signup
- **Dashboard**: http://localhost:3000/dashboard
- **Supabase**: https://supabase.com/dashboard

## 🔑 Default Credentials

> **Note**: You need to create these manually following SETUP_GUIDE.md

- **Super Admin**: Created manually in Supabase
- **Patients**: Can self-register at `/signup`

## 📊 User Roles & Pages

### Super Admin (Full Access)
- ✅ Dashboard Overview
- ✅ Patients Management
- ✅ Bookings/Appointments
- ✅ Consultations
- ✅ Reminders
- ✅ Transactions
- ✅ Settings

### Doctor Admin
- ✅ Dashboard Overview
- ✅ Patients Management
- ✅ Bookings/Appointments
- ✅ Consultations
- ✅ Reminders
- ✅ Transactions
- ❌ Settings

### Receptionist
- ✅ Dashboard Overview
- ✅ Patients Management
- ✅ Bookings/Appointments
- ❌ Consultations
- ✅ Reminders
- ❌ Transactions
- ❌ Settings

### Patient
- ✅ Dashboard Overview
- ❌ All other pages

## 🚀 Common Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Check for errors
npm run lint
```

## 🎨 Color Palette

- **Primary Blue**: `#2563EB` (blue-600)
- **Accent Green**: `#22C55E` (green-600)
- **Success**: `#10B981` (green-500)
- **Warning**: `#F59E0B` (amber-500)
- **Error**: `#EF4444` (red-500)
- **Background**: `#F9FAFB` (gray-50)
- **Text Primary**: `#1E293B` (gray-900)
- **Text Secondary**: `#64748B` (gray-500)

## 📁 Key Files to Customize

### Branding
- `app/page.tsx` - Landing page content
- `components/Sidebar.tsx` - Logo and app name
- `components/Navbar.tsx` - Top bar branding

### Styling
- `app/globals.css` - Global styles
- `tailwind.config.ts` - Tailwind configuration

### Configuration
- `.env.local` - Environment variables
- `lib/supabase.ts` - Supabase client setup

### Authentication
- `store/authStore.ts` - Auth state management
- `components/ProtectedRoute.tsx` - Route protection

## 🗄️ Database Tables

### staff_accounts
- Stores doctor and receptionist accounts
- Links to Supabase auth.users
- Has role field: super_admin, doctor_admin, receptionist

### patients
- Stores patient information
- Self-registered through `/signup`
- Links to Supabase auth.users

### bookings
- Appointment scheduling
- Links patients to doctors

### consultations
- Medical consultation records
- Diagnosis and prescriptions

### transactions
- Billing and payment records
- Service charges and status

## 🔧 Environment Variables

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
```

## 📱 Features Overview

### Authentication
- ✅ Email/Password login
- ✅ Google OAuth
- ✅ Password reset
- ✅ Role-based access

### Patient Management
- ✅ Add new patients
- ✅ View patient list
- ✅ Search patients
- ✅ Patient details

### Appointments
- ✅ Schedule bookings
- ✅ View calendar
- ✅ Manage status
- ✅ Add notes

### Consultations (Doctors Only)
- ✅ Add diagnosis
- ✅ Write prescriptions
- ✅ Consultation history
- ✅ Medical notes

### Reminders
- ✅ Appointment reminders
- ✅ Bulk send
- ✅ Track status
- ✅ WhatsApp integration ready

### Transactions
- ✅ Billing records
- ✅ Payment tracking
- ✅ Revenue analytics
- ✅ Receipt generation

### Settings (Super Admin Only)
- ✅ Staff management
- ✅ Organization details
- ✅ Add doctors/receptionists
- ✅ System configuration

## 🎯 API Routes (Future)

Ready to add:
- `/api/patients` - CRUD operations
- `/api/bookings` - Appointment management
- `/api/consultations` - Medical records
- `/api/reminders` - Send notifications
- `/api/transactions` - Billing operations

## 🔐 Security Features

- ✅ Supabase Authentication
- ✅ Row Level Security (RLS)
- ✅ Role-based routing
- ✅ Protected API routes
- ✅ Secure password handling
- ✅ OAuth integration

## 📈 Analytics & Charts

Dashboard includes:
- Total patients count
- Appointments today
- Monthly revenue
- Pending reminders
- Weekly appointment trend (Line chart)
- Revenue by service (Pie chart)

## 🚨 Common Issues & Fixes

### Issue: Blank page after login
**Fix**: Check browser console, verify Supabase RLS policies

### Issue: "Unauthorized" page shows
**Fix**: User role not set in staff_accounts table

### Issue: Google login fails
**Fix**: Check redirect URLs match in Google Console and Supabase

### Issue: Can't create patient
**Fix**: Verify RLS policies allow INSERT for patients table

### Issue: Environment variables not working
**Fix**: Restart dev server after changing `.env.local`

## 🎨 Customization Tips

### Change Logo
Replace the `Activity` icon in:
- `app/page.tsx` (landing page)
- `components/Sidebar.tsx` (dashboard)

### Modify Colors
Update Tailwind classes:
- `bg-blue-600` → your primary color
- `text-blue-600` → your accent color

### Add New Role
1. Update database CHECK constraint
2. Add to `UserRole` type in `lib/supabase.ts`
3. Update `Sidebar.tsx` menu items
4. Add to `ProtectedRoute` logic

### Add New Page
1. Create `app/dashboard/your-page/page.tsx`
2. Add menu item in `components/Sidebar.tsx`
3. Add role check if needed

## 📦 Dependencies

### Core
- `next` - React framework
- `react` - UI library
- `typescript` - Type safety

### Supabase
- `@supabase/supabase-js` - Backend client

### State & Data
- `zustand` - State management
- `@tanstack/react-query` - Data fetching

### UI & Styling
- `tailwindcss` - Utility CSS
- `lucide-react` - Icons
- `framer-motion` - Animations
- `recharts` - Charts

### Utilities
- `clsx` - Conditional classes
- `tailwind-merge` - Merge Tailwind classes

## 🚀 Deployment Checklist

Before deploying to production:

- [ ] Update Supabase redirect URLs
- [ ] Set environment variables in Vercel
- [ ] Test all user roles
- [ ] Review RLS policies
- [ ] Enable 2FA on Supabase
- [ ] Add custom domain
- [ ] Set up error monitoring
- [ ] Configure email templates
- [ ] Add rate limiting
- [ ] Review security headers

## 📚 Useful Resources

- [Next.js Docs](https://nextjs.org/docs)
- [Supabase Docs](https://supabase.com/docs)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)

---

**Need help?** Check SETUP_GUIDE.md for detailed setup instructions.
