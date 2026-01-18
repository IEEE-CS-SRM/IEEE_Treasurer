# Quick VPS Deployment Guide

## Your VPS Details
- **IP Address:** 65.20.84.46
- **Password:** P)3bxvdQ4}KApjXy

## Step 1: Connect to Your VPS

```bash
ssh root@65.20.84.46
```

When prompted, enter the password: `P)3bxvdQ4}KApjXy`

## Step 2: Run Deployment Script

Once connected to your VPS:

```bash
# Download deployment script
wget https://raw.githubusercontent.com/StarkAg/IEEE_Treasurer/main/deploy.sh

# Make it executable
chmod +x deploy.sh

# Run deployment (will install Node.js, PM2, Nginx)
sudo ./deploy.sh
```

## Step 3: Create Environment File

After the first run, create the environment file:

```bash
cd /var/www/ieee-treasurer

# Create .env.local file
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

## Step 5: Access Your Application

Once deployed, access your application at:
- **URL:** http://65.20.84.46
- **Port:** 80 (Nginx proxy) -> 3002 (Node.js app)

## Useful Commands on VPS

```bash
# Check application status
pm2 status

# View application logs
pm2 logs ieee-treasurer

# Restart application
pm2 restart ieee-treasurer

# Check Nginx status
sudo systemctl status nginx

# View Nginx logs
sudo tail -f /var/log/nginx/error.log
```

## Troubleshooting

If the application doesn't start:
1. Check if port 3002 is in use: `sudo netstat -tlnp | grep 3002`
2. Verify environment variables: `cat /var/www/ieee-treasurer/.env.local`
3. Check build was successful: `ls -la /var/www/ieee-treasurer/.next`

## Security Notes

- Keep your password secure
- Consider setting up SSH keys instead of password authentication
- Set up a firewall: `sudo ufw allow 22/tcp && sudo ufw allow 80/tcp && sudo ufw enable`
- For production, set up SSL with Let's Encrypt
