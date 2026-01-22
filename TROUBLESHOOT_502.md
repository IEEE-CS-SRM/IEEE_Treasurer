# Troubleshooting 502 Bad Gateway Error

## Quick Diagnostic Commands

SSH into your VPS and run these commands to diagnose the issue:

```bash
# SSH into VPS
ssh root@65.20.84.46

# 1. Check if PM2 process is running
pm2 status

# 2. Check PM2 logs for errors
pm2 logs ieee-treasurer --lines 50

# 3. Check if the app is listening on any port
netstat -tlnp | grep -E '3002|3404'

# 4. Check Nginx configuration
cat /etc/nginx/sites-available/ieee-treasurer
cat /etc/nginx/sites-enabled/* | grep treasurer

# 5. Check Nginx error logs
tail -50 /var/log/nginx/error.log

# 6. Check if Nginx can connect to backend
curl http://localhost:3002
curl http://localhost:3404

# 7. Test Nginx configuration
nginx -t

# 8. Check what port the app is configured to run on
cd /var/www/ieee-treasurer
cat ecosystem.config.js | grep PORT
cat package.json | grep start
```

## Common Causes & Solutions

### Issue 1: Port Mismatch (Most Likely)

**Problem:** `package.json` uses port 3404, but `ecosystem.config.js` and Nginx use port 3002.

**Solution:** Update the ecosystem config to match package.json:

```bash
cd /var/www/ieee-treasurer
cat > ecosystem.config.js << 'EOF'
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
      PORT: 3404
    }
  }]
}
EOF

# Update Nginx to use port 3404
sudo sed -i 's/localhost:3002/localhost:3404/g' /etc/nginx/sites-available/ieee-treasurer

# Restart services
pm2 restart ieee-treasurer
pm2 save
nginx -t && systemctl reload nginx
```

### Issue 2: PM2 Process Not Running

**Solution:**
```bash
cd /var/www/ieee-treasurer
pm2 restart ieee-treasurer
# or if it doesn't exist:
pm2 start ecosystem.config.js
pm2 save
pm2 startup  # Run this once to enable auto-start on boot
```

### Issue 3: Application Crashed on Startup

**Check logs:**
```bash
pm2 logs ieee-treasurer --lines 100
```

**Common causes:**
- Missing `.env.local` file
- Environment variables not set correctly
- Build errors (missing `.next` folder)
- Node.js version mismatch

**Fix:**
```bash
cd /var/www/ieee-treasurer

# Ensure .env.local exists
ls -la .env.local

# Rebuild if needed
npm run build

# Restart
pm2 restart ieee-treasurer
```

### Issue 4: Nginx Not Properly Configured

**Check if site is enabled:**
```bash
ls -la /etc/nginx/sites-enabled/ | grep ieee-treasurer
```

**If not enabled:**
```bash
sudo ln -s /etc/nginx/sites-available/ieee-treasurer /etc/nginx/sites-enabled/
nginx -t
sudo systemctl reload nginx
```

**Check Nginx config points to correct port:**
```bash
grep -i proxy_pass /etc/nginx/sites-available/ieee-treasurer
# Should show: proxy_pass http://localhost:3404;
```

### Issue 5: Wrong Domain in Nginx Config

**Check Nginx server_name:**
```bash
grep server_name /etc/nginx/sites-available/ieee-treasurer
```

**It should match your Cloudflare domain:**
```nginx
server_name treasurer.ieeecssrm.in;
```

**Update if needed:**
```bash
sudo sed -i 's/server_name .*/server_name treasurer.ieeecssrm.in;/' /etc/nginx/sites-available/ieee-treasurer
nginx -t && systemctl reload nginx
```

## Complete Fix Script

Run this to fix all common issues:

```bash
#!/bin/bash
cd /var/www/ieee-treasurer

# Fix port mismatch in ecosystem.config.js
cat > ecosystem.config.js << 'EOF'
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
      PORT: 3404
    }
  }]
}
EOF

# Fix Nginx config
sudo sed -i 's/localhost:3002/localhost:3404/g' /etc/nginx/sites-available/ieee-treasurer
sudo sed -i 's/server_name .*/server_name treasurer.ieeecssrm.in;/' /etc/nginx/sites-available/ieee-treasurer

# Ensure site is enabled
[ ! -L /etc/nginx/sites-enabled/ieee-treasurer ] && sudo ln -s /etc/nginx/sites-available/ieee-treasurer /etc/nginx/sites-enabled/

# Rebuild if .next doesn't exist
[ ! -d .next ] && npm run build

# Restart PM2
pm2 restart ieee-treasurer || pm2 start ecosystem.config.js
pm2 save

# Test and reload Nginx
nginx -t && sudo systemctl reload nginx

echo "✅ Fix complete! Check status:"
pm2 status
curl -I http://localhost:3404
```

## Verify Everything is Working

After applying fixes, verify:

```bash
# 1. PM2 is running
pm2 status | grep ieee-treasurer

# 2. App is listening on port 3404
netstat -tlnp | grep 3404

# 3. Can curl the app locally
curl -I http://localhost:3404

# 4. Nginx can proxy correctly
curl -I http://localhost

# 5. Check recent logs
pm2 logs ieee-treasurer --lines 20
tail -20 /var/log/nginx/error.log
```

If all these pass, Cloudflare should now be able to reach your server!
