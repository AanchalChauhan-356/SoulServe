# Supabase Setup Guide

## Your Project Database Configuration

✅ **Your project is configured to use ONLY Supabase** - no other database is configured.

The connection is managed through the `DATABASE_URL` secret in Replit Secrets.

---

## How to Set Up Your Supabase Database

### Step 1: Run the Schema in Supabase

1. Open your **Supabase Dashboard**
2. Go to **SQL Editor** (in the left sidebar)
3. Click **"New Query"**
4. Copy the entire contents of `supabase-schema.sql` file
5. Paste it into the SQL Editor
6. Click **"Run"** to execute the schema

### Step 2: Verify Tables Created

After running the schema, you should see these tables in your database:

- **users** - User accounts (donors, recipients, volunteers, admins)
- **food_listings** - Food donation listings
- **requests** - Requests from recipients for food listings
- **deliveries** - Delivery tracking by volunteers

### Step 3: Check Row Level Security (Optional)

For production use, consider enabling Row Level Security (RLS) in Supabase:

1. Go to **Authentication** > **Policies**
2. Enable RLS on each table
3. Create policies based on your security requirements

---

## Database Schema Overview

### Tables

#### 1. **users**
- Stores all user accounts (donors, recipients, volunteers, admins)
- Fields: username, email, password (hashed), full_name, role, phone, address

#### 2. **food_listings**
- Food items available for donation
- Fields: title, description, category, quantity, unit, expiry_date, pickup_location, status
- Links to: users (donor)

#### 3. **requests**
- Recipient requests for food listings
- Fields: message, status
- Links to: food_listings, users (recipient)

#### 4. **deliveries**
- Volunteer delivery tracking
- Fields: status, pickup_time, delivery_time, notes
- Links to: requests, users (volunteer)

### Enums

- **user_role**: donor, recipient, volunteer, admin
- **listing_status**: available, reserved, completed, cancelled
- **request_status**: pending, approved, rejected, completed
- **delivery_status**: pending, in_transit, delivered, cancelled

---

## Connection Details

Your application connects to Supabase using the `DATABASE_URL` environment variable stored in Replit Secrets.

**Connection String Format:**
```
postgresql://postgres:[YOUR-PASSWORD]@[HOST]:[PORT]/postgres
```

The connection is established in `server/storage.ts` using the `postgres` driver.

---

## Next Steps

1. ✅ Run `supabase-schema.sql` in your Supabase SQL Editor
2. ✅ Your app will automatically connect and use your Supabase database
3. ✅ Test the application to ensure everything works

All database operations in your app now go directly to your Supabase database!
