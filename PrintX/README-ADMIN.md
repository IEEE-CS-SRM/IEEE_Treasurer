# PrintX Admin Page Deployment Guide

This guide explains how to deploy the admin page separately to Vercel using the Vercel CLI.

## Prerequisites

1. **Vercel CLI** - Install globally:
   ```bash
   npm install -g vercel
   ```

2. **Vercel Account** - Make sure you have a Vercel account

## Quick Deployment Steps

### Option 1: Using the Deployment Script (Recommended)

1. Make the script executable:
   ```bash
   chmod +x admin-deploy.sh
   ```

2. Run the deployment script:
   ```bash
   ./admin-deploy.sh
   ```

### Option 2: Manual Deployment

1. **Login to Vercel** (if not already logged in):
   ```bash
   vercel login
   ```

2. **Deploy the admin page**:
   ```bash
   vercel --prod --name printx-admin --config vercel-admin.json
   ```

3. **Set Environment Variables** (if needed):
   ```bash
   vercel env add APPS_SCRIPT_WEB_APP_URL
   vercel env add NEXT_PUBLIC_APPS_SCRIPT_WEB_APP_URL
   ```

## Environment Variables

Make sure to set these environment variables in your Vercel project:

- `APPS_SCRIPT_WEB_APP_URL` - Your Google Apps Script Web App URL
- `NEXT_PUBLIC_APPS_SCRIPT_WEB_APP_URL` - Public Apps Script URL (optional, for client-side)
- `NEXT_PUBLIC_ADMIN_ONLY` - Set to `true` so the user-facing site is disabled on the admin deployment

You can set them via:
- Vercel Dashboard: Project Settings → Environment Variables
- Vercel CLI: `vercel env add VARIABLE_NAME`

## Project Structure

The admin page consists of:

- **Admin Page**: `/pages/admin.tsx` - Main admin dashboard
- **Admin API**: `/pages/api/admin/orders.ts` - API endpoint for fetching all orders
- **Order API**: `/pages/api/order.ts` - Existing order management API

## Features

The admin page provides:

- ✅ View all orders
- ✅ Filter orders by status (All, Pending, Fulfilled)
- ✅ Update order status
- ✅ View order details (files, pricing, payment info)
- ✅ Refresh orders list
- ✅ Responsive design

## Updating the Deployment

To update the admin page after making changes:

```bash
vercel --prod --name printx-admin --config vercel-admin.json
```

Or use the deployment script:

```bash
./admin-deploy.sh
```

## Troubleshooting

### Issue: "Vercel CLI not found"
**Solution**: Install Vercel CLI globally:
```bash
npm install -g vercel
```

### Issue: "Not logged in"
**Solution**: Login to Vercel:
```bash
vercel login
```

### Issue: "Environment variables not set"
**Solution**: Set them via Vercel dashboard or CLI:
```bash
vercel env add APPS_SCRIPT_WEB_APP_URL production
```

### Issue: "Orders not loading"
**Solution**: 
1. Check that `APPS_SCRIPT_WEB_APP_URL` is set correctly
2. Verify your Apps Script is deployed and accessible
3. Check browser console for errors
4. Ensure your Apps Script supports the `getAllOrders` action (or modify the API to match your implementation)

## Custom Domain

To add a custom domain to your admin page:

1. Go to Vercel Dashboard → Your Project → Settings → Domains
2. Add your custom domain
3. Follow the DNS configuration instructions

## Security Considerations

⚠️ **Important**: The admin page is currently accessible to anyone. Consider adding:

- Authentication (e.g., NextAuth.js)
- Password protection
- IP whitelisting
- Vercel's password protection feature

To enable Vercel's password protection:
1. Go to Project Settings → Deployment Protection
2. Enable "Password Protection"
3. Set a password

## Support

For issues or questions:
- Check Vercel documentation: https://vercel.com/docs
- Check Next.js documentation: https://nextjs.org/docs


