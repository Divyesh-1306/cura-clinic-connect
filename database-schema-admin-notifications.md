# Database Schema for Admin Notifications

## admin_notifications Table

This table stores notifications for the super admin about doctor signups and subscriptions.

```sql
CREATE TABLE IF NOT EXISTS admin_notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type TEXT NOT NULL, -- 'new_doctor_signup' or 'doctor_subscribed'
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  doctor_id UUID NOT NULL,
  doctor_email TEXT NOT NULL,
  subscription_plan TEXT,
  payment_id TEXT,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX idx_admin_notifications_read ON admin_notifications(read);
CREATE INDEX idx_admin_notifications_created_at ON admin_notifications(created_at DESC);
CREATE INDEX idx_admin_notifications_doctor_id ON admin_notifications(doctor_id);
```

## doctors Table Updates

Add payment tracking fields to the doctors table:

```sql
ALTER TABLE doctors ADD COLUMN IF NOT EXISTS payment_id TEXT;
ALTER TABLE doctors ADD COLUMN IF NOT EXISTS order_id TEXT;
```

## Usage

### When Doctor Signs Up:
- Insert notification with type 'new_doctor_signup'
- No payment details yet

### When Doctor Subscribes:
- Insert notification with type 'doctor_subscribed'
- Include subscription_plan and payment_id
- Send email to super admin

### Email Notification:
- Sent to: divyesh@apexmeridian.xyz
- Contains: Doctor details, subscription plan, payment ID
- Action required: Approve and assign doctor_admin role
