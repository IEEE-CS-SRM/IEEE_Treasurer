# IEEE Computer Society SRM - Treasurer Portal

Production-ready internal dashboard for financial management and order tracking.

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Supabase (Auth, Database, Storage)
- Recharts

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up Supabase:
   - Create a new Supabase project
   - Run the SQL schema from `supabase/schema.sql`
   - Copy `.env.local.example` to `.env.local` and fill in your Supabase credentials

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## User Roles

- **Treasurer**: Full access (create, edit, approve, export)
- **Admin**: Read-only access to all financial data
- **Member**: Can submit expenses and view own submissions

## Features

- Lanyard & Merchandise Order System
- Expense Submission & Tracking
- Financial Dashboard with Analytics
- Event-wise Accounting
- Audit Logging & Transparency
- Export to Excel/PDF

