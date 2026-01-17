# Quick Start: Deploy Admin Page to Vercel

## Step 1: Install Vercel CLI

```bash
npm install -g vercel
```

## Step 2: Login to Vercel

```bash
vercel login
```

## Step 3: Deploy Admin Page

Run this command from your project root:

```bash
vercel --prod --name printx-admin --config vercel-admin.json
```

Or use the deployment script:

```bash
./admin-deploy.sh
```

## Step 4: Set Environment Variables

After deployment, set your environment variables in Vercel:

1. Go to https://vercel.com/dashboard
2. Select your `printx-admin` project
3. Go to Settings → Environment Variables
4. Add:
   - `APPS_SCRIPT_WEB_APP_URL` = Your Google Apps Script Web App URL
   - `NEXT_PUBLIC_APPS_SCRIPT_WEB_APP_URL` = Same URL (for client-side if needed)
   - `NEXT_PUBLIC_ADMIN_ONLY` = `true` (hides the customer-facing site)

Or use CLI:

```bash
vercel env add APPS_SCRIPT_WEB_APP_URL production
```

## Step 5: Access Your Admin Page

After deployment, Vercel will provide you with a URL like:
`https://printx-admin.vercel.app/admin`

## Updating

To update after making changes:

```bash
vercel --prod --name printx-admin --config vercel-admin.json
```

## Troubleshooting

- **Orders not showing?** Make sure `APPS_SCRIPT_WEB_APP_URL` is set correctly
- **Can't deploy?** Make sure you're logged in: `vercel login`
- **Need help?** Check `README-ADMIN.md` for detailed documentation


