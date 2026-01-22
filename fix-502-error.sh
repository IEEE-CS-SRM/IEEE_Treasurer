#!/bin/bash
# Fix 502 Bad Gateway Error - IEEE Treasurer Portal
# Run this on your VPS to fix port mismatches and configuration issues

set -e

echo "🔧 Fixing 502 Bad Gateway Error..."
echo ""

APP_DIR="/var/www/ieee-treasurer"
APP_NAME="ieee-treasurer"

# Check if running as root
if [ "$EUID" -ne 0 ]; then 
    echo "⚠️  Please run as root or use sudo"
    exit 1
fi

# Navigate to app directory
if [ ! -d "$APP_DIR" ]; then
    echo "❌ App directory not found: $APP_DIR"
    exit 1
fi

cd "$APP_DIR"

echo "📍 Current directory: $(pwd)"
echo ""

# Step 1: Fix ecosystem.config.js (ensure PORT is 3404 to match package.json)
echo "1️⃣  Fixing PM2 ecosystem config (PORT: 3404)..."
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
echo "   ✅ ecosystem.config.js updated"
echo ""

# Step 2: Fix Nginx configuration
echo "2️⃣  Fixing Nginx configuration..."
NGINX_CONFIG="/etc/nginx/sites-available/${APP_NAME}"

# Check if config exists
if [ -f "$NGINX_CONFIG" ]; then
    # Update proxy_pass port to 3404
    sed -i 's|proxy_pass http://localhost:3002|proxy_pass http://localhost:3404|g' "$NGINX_CONFIG"
    sed -i 's|proxy_pass http://127.0.0.1:3002|proxy_pass http://localhost:3404|g' "$NGINX_CONFIG"
    echo "   ✅ Updated proxy_pass to port 3404"
else
    # Create Nginx config if it doesn't exist
    echo "   ⚠️  Nginx config not found, creating it..."
    cat > "$NGINX_CONFIG" << 'EOF'
server {
    listen 80;
    server_name treasurer.ieeecssrm.in;

    location / {
        proxy_pass http://localhost:3404;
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
EOF
    echo "   ✅ Created Nginx config"
fi

# Ensure site is enabled
if [ ! -L "/etc/nginx/sites-enabled/${APP_NAME}" ]; then
    echo "   🔗 Enabling Nginx site..."
    ln -s "$NGINX_CONFIG" "/etc/nginx/sites-enabled/${APP_NAME}"
    echo "   ✅ Site enabled"
fi
echo ""

# Step 3: Check if .env.local exists
echo "3️⃣  Checking environment variables..."
if [ ! -f ".env.local" ]; then
    echo "   ⚠️  .env.local not found!"
    echo "   Please create it with your Supabase credentials"
else
    echo "   ✅ .env.local exists"
fi
echo ""

# Step 4: Rebuild if .next doesn't exist
echo "4️⃣  Checking build..."
if [ ! -d ".next" ]; then
    echo "   🔨 Building application..."
    npm run build
    echo "   ✅ Build complete"
else
    echo "   ✅ Build directory exists"
fi
echo ""

# Step 5: Restart PM2
echo "5️⃣  Restarting PM2 process..."
pm2 delete "$APP_NAME" 2>/dev/null || true
pm2 start ecosystem.config.js
pm2 save
echo "   ✅ PM2 process restarted"
echo ""

# Step 6: Test and reload Nginx
echo "6️⃣  Testing and reloading Nginx..."
if nginx -t; then
    systemctl reload nginx
    echo "   ✅ Nginx reloaded successfully"
else
    echo "   ❌ Nginx configuration test failed!"
    echo "   Check the error above and fix manually"
    exit 1
fi
echo ""

# Step 7: Wait a moment for app to start
echo "7️⃣  Waiting for application to start..."
sleep 3

# Step 8: Verify everything is working
echo "8️⃣  Verifying deployment..."
echo ""

echo "📊 PM2 Status:"
pm2 status "$APP_NAME" || echo "   ⚠️  Process not found in PM2"

echo ""
echo "🌐 Port Check:"
if netstat -tlnp 2>/dev/null | grep -E ':(3404|3002)' > /dev/null; then
    echo "   ✅ Application is listening on a port"
    netstat -tlnp 2>/dev/null | grep -E ':(3404|3002)' || true
else
    echo "   ⚠️  Application might not be listening yet"
fi

echo ""
echo "🔍 Local Connection Test:"
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3404 | grep -q "200\|301\|302"; then
    echo "   ✅ Application is responding on port 3404"
else
    echo "   ⚠️  Application not responding on port 3404"
    echo "   Check logs: pm2 logs $APP_NAME"
fi

echo ""
echo "📋 Recent PM2 Logs (last 10 lines):"
pm2 logs "$APP_NAME" --lines 10 --nostream || true

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Fix script completed!"
echo ""
echo "📝 Next steps:"
echo "   1. Check PM2 logs: pm2 logs $APP_NAME"
echo "   2. Check Nginx logs: tail -f /var/log/nginx/error.log"
echo "   3. Test locally: curl http://localhost:3404"
echo "   4. Visit your site: https://treasurer.ieeecssrm.in"
echo ""
echo "If issues persist, check TROUBLESHOOT_502.md for detailed diagnostics"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
