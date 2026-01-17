# Project Structure

## Overview

This is a production-ready Next.js 14 application for IEEE Computer Society SRM Treasurer Portal.

## Directory Structure

```
IEEE_Treasurer/
├── app/                          # Next.js App Router
│   ├── (dashboard)/             # Dashboard route group
│   │   ├── dashboard/           # Main dashboard page
│   │   ├── orders/              # Orders management
│   │   ├── expenses/            # Expenses management
│   │   ├── events/              # Events management
│   │   │   └── [id]/           # Event detail page
│   │   ├── reports/             # Reports & exports
│   │   ├── settings/            # Settings & audit logs
│   │   └── layout.tsx           # Dashboard layout
│   ├── login/                   # Login page
│   ├── globals.css              # Global styles
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Root redirect
│
├── components/                   # React components
│   ├── auth/                    # Authentication components
│   ├── dashboard/               # Dashboard components
│   ├── events/                  # Event components
│   ├── expenses/                # Expense components
│   ├── layout/                  # Layout components (Sidebar, Header)
│   ├── orders/                  # Order components
│   ├── reports/                 # Report components
│   └── settings/                # Settings components
│
├── lib/                         # Utility libraries
│   ├── auth.ts                  # Authentication helpers
│   ├── supabase/                # Supabase client setup
│   │   ├── client.ts            # Browser client
│   │   ├── server.ts            # Server client
│   │   └── middleware.ts        # Middleware helper
│   ├── types.ts                 # TypeScript types
│   └── utils.ts                 # Utility functions
│
├── supabase/                    # Database schema
│   ├── schema.sql               # Main database schema
│   └── storage-setup.sql        # Storage bucket setup
│
├── public/                       # Static assets (create this)
│   └── ieee/                    # IEEE branding assets
│       ├── logo.png
│       ├── cs-logo.svg
│       ├── banners/
│       └── icons/
│
├── middleware.ts                # Next.js middleware
├── package.json                 # Dependencies
├── tsconfig.json                # TypeScript config
├── tailwind.config.ts           # Tailwind config
├── next.config.js               # Next.js config
└── README.md                    # Project documentation
```

## Key Features

### 1. Authentication & Authorization
- Supabase Auth integration
- Role-based access control (Treasurer, Admin, Member)
- Protected routes with middleware

### 2. Orders Management
- Create, view, update orders
- Status workflow: Requested → Approved → Ordered → Delivered
- Vendor tracking
- Event linking

### 3. Expenses Management
- Submit expenses with bill uploads
- Approval workflow (Pending → Approved/Rejected)
- Category-based organization
- Payment mode tracking

### 4. Events Management
- Create events with budgets
- Track spending per event
- Budget usage visualization
- Link expenses and orders to events

### 5. Financial Dashboard
- Current balance overview
- Monthly expense trends (charts)
- Category-wise breakdown
- Recent transactions

### 6. Reports & Export
- Export to Excel (XLSX)
- Export to PDF
- Filter by type (expenses, orders, all)

### 7. Audit & Transparency
- Immutable audit logs
- Edit history tracking
- User action logging
- Timestamp tracking

## Database Schema

### Tables
- `profiles` - User profiles with roles
- `events` - Event information and budgets
- `orders` - Lanyard and merchandise orders
- `expenses` - Expense submissions
- `audit_logs` - System audit trail
- `expense_history` - Expense edit history
- `order_history` - Order edit history

### Security
- Row Level Security (RLS) enabled on all tables
- Role-based policies
- Secure file uploads via Supabase Storage

## Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage
- **Charts**: Recharts
- **Export**: XLSX, jsPDF

## Design System

- **Theme**: Dark/black IEEE-style
- **Colors**: 
  - Background: Charcoal black (#0A0A0A)
  - Surface: Dark gray (#1A1A1A)
  - Accent: IEEE Blue (#00629B)
- **Typography**: Inter font family
- **UI Style**: Minimal, flat, enterprise-grade

## Deployment

Ready for deployment on:
- Vercel (recommended for Next.js)
- Netlify
- Any Node.js hosting platform

Ensure environment variables are set in your deployment platform.

