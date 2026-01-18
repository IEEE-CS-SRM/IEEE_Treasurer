# Treasurer Management Panel - Complete Documentation

## Overview

A complete replacement for Google Sheets to manage IEEE lanyard payments. Built with Next.js, Supabase (PostgreSQL), and TypeScript.

## Features

✅ **Payment Status Management** - PAID / PENDING / VERIFIED  
✅ **Search & Filter** - By email, registration number, status  
✅ **CSV Export** - Download all payments as CSV  
✅ **Add/Edit Payments** - Full CRUD operations  
✅ **Quick Actions** - One-click status updates  
✅ **Real-time Updates** - Auto-refresh every 3 seconds  
✅ **Authentication** - Treasurer-only access  
✅ **CSV Import** - Migrate legacy data from CSV  

## Database Schema

### Orders Table
```sql
- id (UUID, Primary Key)
- item_name (TEXT) - e.g., "IEEE Lanyard"
- quantity (INTEGER)
- vendor_name (TEXT)
- cost_per_unit (DECIMAL)
- total_cost (DECIMAL, GENERATED)
- expected_delivery_date (DATE)
- status (order_status ENUM) - requested/approved/ordered/delivered
- payment_status (TEXT) - PAID/PENDING/VERIFIED
- paid_by_name (TEXT)
- paid_by_email (TEXT)
- registration_number (TEXT)
- transaction_id (TEXT)
- payment_proof_url (TEXT)
- domain (TEXT)
- year_of_study (TEXT)
- created_at (TIMESTAMPTZ)
- updated_at (TIMESTAMPTZ)
```

## API Endpoints

### GET `/api/lanyards`
Fetch all payments with optional filters:
- `?email=xxx` - Filter by email
- `?registration=xxx` - Filter by registration number
- `?status=PAID|PENDING|VERIFIED` - Filter by status
- `?limit=100&offset=0` - Pagination

**Response:**
```json
{
  "data": [...],
  "count": 52
}
```

### POST `/api/lanyards`
Add new payment:
```json
{
  "paid_by_name": "John Doe",
  "paid_by_email": "john@example.com",
  "registration_number": "RA123456",
  "transaction_id": "TXN123",
  "payment_proof_url": "https://...",
  "payment_status": "PENDING"
}
```

### PUT `/api/lanyards`
Update payment:
```json
{
  "id": "uuid-here",
  "payment_status": "VERIFIED",
  "paid_by_name": "Updated Name"
}
```

### DELETE `/api/lanyards?id=uuid`
Soft delete payment (removes payment_status)

### GET `/api/lanyards/export`
Export all payments as CSV file

## Setup Instructions

### 1. Database Setup

Run these SQL scripts in Supabase SQL Editor (in order):

1. **Add payment status column:**
   ```bash
   scripts/add-payment-status.sql
   ```

2. **Fix RLS policies:**
   ```bash
   scripts/fix-orders-rls.sql
   ```

### 2. Import Legacy CSV Data

```bash
node scripts/import-csv-payments.js <path-to-csv-file>
```

Example:
```bash
node scripts/import-csv-payments.js LANYARD_Payments_Responses.csv
```

### 3. Access the Panel

- **URL:** http://localhost:3404/lanyards
- **Login:** Use treasurer credentials (configured in `lib/committee.ts`)

## Usage Guide

### Adding a Payment

1. Click "+ New Payment" button
2. Fill in required fields:
   - Paid By (Name) *
   - Email Address *
3. Optional fields:
   - Registration Number
   - Transaction ID
   - Payment Proof URL
   - Domain
   - Year of Study
4. Select Payment Status (PENDING/PAID/VERIFIED)
5. Click "Add Payment"

### Searching Payments

- **By Email:** Type in "Search Email" field
- **By Registration:** Type in "Search Registration" field
- **By Status:** Select from "Filter Status" dropdown

### Updating Payment Status

1. Click the **✓** button next to a payment to mark as VERIFIED
2. Or click **✎** to edit full payment details

### Exporting Data

Click **"📥 Export CSV"** button to download all payments as CSV file.

## File Structure

```
app/
  api/
    lanyards/
      route.ts          # CRUD API endpoints
      export/
        route.ts        # CSV export endpoint
  lanyards/
    page.tsx            # Lanyards page

components/
  lanyards/
    LanyardsManager.tsx # Main UI component

scripts/
  add-payment-status.sql      # Add payment_status column
  fix-orders-rls.sql          # Fix RLS policies
  import-csv-payments.js       # CSV import script
```

## Authentication

Treasurer authentication is handled via:
- `lib/committee.ts` - Committee member list
- `components/auth/ProtectedRoute.tsx` - Route protection
- Login page validates against committee members

## Migration from Google Sheets

1. Export your Google Sheet as CSV
2. Run import script:
   ```bash
   node scripts/import-csv-payments.js your-exported-file.csv
   ```
3. Verify data in Supabase dashboard
4. Start using the panel!

## Troubleshooting

### "No orders found" / RLS Error

Run `scripts/fix-orders-rls.sql` in Supabase SQL Editor to fix RLS policies.

### CSV Import Fails

- Check CSV format matches expected columns
- Ensure SUPABASE_SERVICE_ROLE_KEY is in `.env.local`
- Check Supabase logs for detailed errors

### Search Not Working

- Ensure RLS policies allow SELECT operations
- Check browser console for API errors
- Verify API endpoint is accessible

## Security Notes

- All API routes use Supabase RLS for authorization
- Service role key only used for imports (server-side)
- Frontend uses anon key with proper RLS policies
- Treasurer-only access enforced via authentication

## Future Enhancements

- Bulk status updates
- Payment analytics dashboard
- Email notifications
- Payment reminders
- Advanced filtering options
