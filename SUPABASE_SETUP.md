# Supabase Setup Instructions

## 1. Set Up Database Schema

**IMPORTANT:** Before syncing data, you must create the database tables.

1. Go to your Supabase dashboard: https://pgghuorphotttadqsiac.supabase.co
2. Navigate to SQL Editor
3. Copy and paste the contents of `supabase/schema.sql`
4. Run the SQL to create all necessary tables

## 2. Update Environment Variables

Create or update `.env.local` file in the root directory with:

```env
NEXT_PUBLIC_SUPABASE_URL=https://pgghuorphotttadqsiac.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBnZ2h1b3JwaG90dHRhZHFzaWFjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYzNDA4MjUsImV4cCI6MjA4MTkxNjgyNX0.7m7TiaWgVW39wPJOEAYegUkGZafdRXoOmsOwchzD_2w
```

## 3. Sync Data to Supabase

Run the sync script to upload the latest expenses data:

```bash
npm run sync:supabase
```

This will:
- Create a user profile if it doesn't exist
- Insert/update all 10 expenses from the latest data
- Show success/error messages

## 4. Verify Data

Check your Supabase dashboard to verify the data was inserted correctly.

## Notes

- The script uses `upsert` so it won't create duplicates if run multiple times
- Make sure your Supabase database has the correct schema (see `supabase/schema.sql`)
- The expenses will be linked to the user profile created/used
- If you see "table does not exist" errors, make sure you've run the schema.sql file first