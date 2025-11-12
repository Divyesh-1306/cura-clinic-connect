# 🚀 Quick Start - Get Running in 5 Minutes!

## Before You Start

Make sure you have:
- ✅ Node.js installed (v18 or higher)
- ✅ A Supabase account (free at supabase.com)
- ✅ Your Supabase URL and anon key

---

## Step 1: Configure Environment (2 minutes)

1. Open `.env.local` file
2. Replace these values:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbG...your_key_here
   ```
3. Save the file

---

## Step 2: Setup Database (2 minutes)

1. Go to Supabase Dashboard → SQL Editor
2. Open `database-setup.sql` from this project
3. Copy the entire file
4. Paste into SQL Editor
5. Click **Run**
6. ✅ Done! All tables created

---

## Step 3: Run the App (1 minute)

Open terminal in project folder:

```bash
# Install dependencies (only first time)
npm install

# Start the app
npm run dev
```

Open: http://localhost:3000

---

## Step 4: Create Admin Account (Optional)

### Sign Up First:
1. Go to: http://localhost:3000/signup
2. Fill the form and submit
3. Note your email

### Make Yourself Admin:
1. In Supabase → Authentication
2. Find your user, copy the ID
3. In SQL Editor, run:

```sql
INSERT INTO staff_accounts (user_id, org_id, role, full_name, email)
VALUES (
  'YOUR_USER_ID_HERE',
  uuid_generate_v4(),
  'super_admin',
  'Your Name',
  'your@email.com'
);
```

4. Login again at http://localhost:3000/login
5. You now have full access!

---

## ✅ That's It!

Your clinic management system is running!

### Next Steps:
- Explore all pages
- Add test data
- Customize branding
- Deploy to Vercel

### Need More Help?
- **Full Setup**: See `SETUP_GUIDE.md`
- **Commands**: See `QUICK_REFERENCE.md`
- **Checklist**: See `FINAL_CHECKLIST.md`

---

## 🎉 Enjoy ClinicConnect!
