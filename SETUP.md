# Setup Guide

## Prerequisites

- Node.js 18+ installed
- A Supabase account and project

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Set Up Supabase

1. Create a new Supabase project at https://supabase.com
2. Go to SQL Editor and run the schema:
   - Copy and paste the contents of `supabase/schema.sql`
   - Execute the SQL
3. Set up Storage:
   - Go to Storage in Supabase dashboard
   - Create a new bucket named `bills` (public)
   - Or run `supabase/storage-setup.sql` in SQL Editor
4. Get your Supabase credentials:
   - Go to Project Settings > API
   - Copy your Project URL and anon/public key

## Step 3: Configure Environment Variables

1. Copy `.env.local.example` to `.env.local`
2. Fill in your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

## Step 4: Set Up IEEE Assets (Optional)

Create the following directory structure in `public/`:

```
public/
  ieee/
    logo.png
    cs-logo.svg
    banners/
    icons/
```

Place your IEEE branding assets in these directories. The app will work without them, but branding will be minimal.

## Step 5: Create Initial User

1. Go to Authentication > Users in Supabase
2. Create a new user manually or enable email signup
3. After creating a user, run this SQL to set their role:

```sql
-- Set user as treasurer (replace 'user-email@example.com' with actual email)
UPDATE public.profiles
SET role = 'treasurer'
WHERE email = 'user-email@example.com';
```

Or insert directly:

```sql
-- First create auth user, then:
INSERT INTO public.profiles (id, email, full_name, role)
VALUES (
  'user-uuid-from-auth',
  'treasurer@ieee.org',
  'Treasurer Name',
  'treasurer'
);
```

## Step 6: Run Development Server

```bash
npm run dev
```

Open http://localhost:3000 and log in with your credentials.

## User Roles

- **treasurer**: Full access to all features
- **admin**: Read-only access to all financial data
- **member**: Can submit expenses and view own submissions

## Production Deployment

1. Build the project:
```bash
npm run build
```

2. Deploy to Vercel, Netlify, or your preferred platform
3. Set environment variables in your deployment platform
4. Ensure Supabase RLS policies are correctly configured

## Troubleshooting

### Authentication Issues
- Ensure Supabase URL and keys are correct in `.env.local`
- Check that RLS policies are enabled and configured correctly

### Storage Issues
- Verify the `bills` bucket exists in Supabase Storage
- Check storage policies allow authenticated users to upload

### Database Errors
- Ensure all SQL schema has been executed
- Check that all tables and functions were created successfully

