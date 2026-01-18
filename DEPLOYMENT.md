# VPS Deployment Guide

This guide will help you deploy the IEEE Treasurer Portal to your VPS.

## Prerequisites

- VPS with Ubuntu 20.04+ or Debian 10+
- Root or sudo access
- Domain name (optional, can use IP address)
- Supabase project credentials

## Quick Deployment

1. **Connect to your VPS:**
```bash
ssh root@your-vps-ip
```

2. **Download and run the deployment script:**
```bash
wget https://raw.githubusercontent.com/StarkAg/IEEE_Treasurer/main/deploy.sh
chmod +x deploy.sh
sudo ./deploy.sh
```

3. **Create `.env.local` file:**
```bash
cd /var/www/ieee-treasurer
nano .env.local
```

Add your environment variables:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
DEMO_MODE=false
```

4. **Run the deployment script again** to complete setup:
```bash
sudo ./deploy.sh
```

## Manual Deployment

### Step 1: Install Dependencies

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2
sudo npm install -g pm2

# Install Nginx
sudo apt-get install -y nginx
```

### Step 2: Clone Repository

```bash
# Create app directory
sudo mkdir -p /var/www/ieee-treasurer
cd /var/www/ieee-treasurer

# Clone repository
sudo git clone https://github.com/StarkAg/IEEE_Treasurer.git .

# Install dependencies
sudo npm ci --production
```

### Step 3: Configure Environment Variables

```bash
# Create .env.local file
sudo nano /var/www/ieee-treasurer/.env.local
```

Add:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
DEMO_MODE=false
```

### Step 4: Build Application

```bash
cd /var/www/ieee-treasurer
sudo npm run build
```

### Step 5: Setup PM2

```bash
# Create ecosystem file
sudo nano /var/www/ieee-treasurer/ecosystem.config.js
```

Add:
```javascript
module.exports = {
  apps: [{
    name: 'ieee-treasurer',
    script: 'npm',
    args: 'start',
    cwd: '/var/www/ieee-treasurer',
    instances: 1,
    exec_mode: 'fork',
    env: {
      NODE_ENV: 'production',
      PORT: 3002
    }
  }]
}
```

Start application:
```bash
cd /var/www/ieee-treasurer
sudo pm2 start ecosystem.config.js
sudo pm2 save
sudo pm2 startup
```

### Step 6: Configure Nginx

```bash
# Create Nginx config
sudo nano /etc/nginx/sites-available/ieee-treasurer
```

Add:
```nginx
server {
    listen 80;
    server_name your-domain.com;  # or your VPS IP

    location / {
        proxy_pass http://localhost:3002;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/ieee-treasurer /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

## SSL Setup (Optional but Recommended)

Install Certbot:
```bash
sudo apt-get install certbot python3-certbot-nginx
```

Get SSL certificate:
```bash
sudo certbot --nginx -d your-domain.com
```

## Updating the Application

To update the application after making changes:

```bash
cd /var/www/ieee-treasurer
sudo git pull origin main
sudo npm ci --production
sudo npm run build
sudo pm2 restart ieee-treasurer
```

## Useful Commands

- **Check application status:** `pm2 status`
- **View logs:** `pm2 logs ieee-treasurer`
- **Restart application:** `pm2 restart ieee-treasurer`
- **Stop application:** `pm2 stop ieee-treasurer`
- **View Nginx logs:** `sudo tail -f /var/log/nginx/error.log`

## Troubleshooting

### Application not starting
- Check PM2 logs: `pm2 logs ieee-treasurer`
- Verify environment variables are set correctly
- Check if port 3002 is available: `sudo netstat -tlnp | grep 3002`

### Nginx errors
- Test Nginx config: `sudo nginx -t`
- Check Nginx logs: `sudo tail -f /var/log/nginx/error.log`
- Verify proxy_pass URL is correct

### Build errors
- Ensure Node.js version is 18+
- Check if all dependencies are installed: `npm ci`
- Clear Next.js cache: `rm -rf .next`

## Security Considerations

1. **Firewall Setup:**
```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

2. **Keep system updated:**
```bash
sudo apt update && sudo apt upgrade -y
```

3. **Regular backups** of your `.env.local` file and database

4. **Monitor logs** regularly for suspicious activity
