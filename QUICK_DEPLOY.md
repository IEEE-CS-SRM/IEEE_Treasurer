# Quick VPS Deployment - Manual Steps

Since automated deployment requires SSH password tools, here are the manual steps to deploy:

## Step 1: Connect to VPS

```bash
ssh root@65.20.84.46
# Password: P)3bxvdQ4}KApjXy
```

## Step 2: Run Deployment Script

Once connected to your VPS, run these commands:

```bash
# Download and run deployment script
wget https://raw.githubusercontent.com/StarkAg/IEEE_Treasurer/main/deploy.sh
chmod +x deploy.sh
sudo ./deploy.sh
```

## Step 3: Create Environment File

After the first run, create the `.env.local` file:

```bash
cd /var/www/ieee-treasurer

cat > .env.local << 'EOF'
NEXT_PUBLIC_SUPABASE_URL=https://pgghuorphotttadqsiac.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBnZ2h1b3JwaG90dHRhZHFzaWFjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYzNDA4MjUsImV4cCI6MjA4MTkxNjgyNX0.7m7TiaWgVW39wPJOEAYegUkGZafdRXoOmsOwchzD_2w
DEMO_MODE=false
EOF
```

## Step 4: Complete Deployment

Run the deployment script again:

```bash
cd /var/www/ieee-treasurer
sudo ./deploy.sh
```

## Step 5: Access Application

Once deployed, your application will be available at:
- **Direct access:** http://65.20.84.46:3002
- **PM2 status:** `pm2 status`
- **View logs:** `pm2 logs ieee-treasurer`

## Optional: Setup Nginx Proxy

To access via port 80 (optional, won't affect existing projects):

```bash
# Link the Nginx config (already created by script)
ln -s /etc/nginx/sites-available/ieee-treasurer /etc/nginx/sites-enabled/ieee-treasurer

# Test and reload Nginx
nginx -t
systemctl reload nginx
```

Then access via the configured domain or add a location block to your existing Nginx config.

## Verification

Check if everything is running:

```bash
# Check PM2 status
pm2 status

# Check if port 3002 is listening
ss -tlnp | grep 3002

# Check application logs
pm2 logs ieee-treasurer --lines 50
```

## Troubleshooting

If the app doesn't start:

```bash
# Check environment variables
cat /var/www/ieee-treasurer/.env.local

# Check build output
ls -la /var/www/ieee-treasurer/.next

# Check PM2 logs
pm2 logs ieee-treasurer --err
```
