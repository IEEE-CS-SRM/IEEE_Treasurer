#!/bin/bash
# Script to upload missing validator files to VPS

VPS_HOST="root@65.20.84.46"
VPS_PATH="/var/www/ieee-treasurer"

echo "Uploading validator files to VPS..."

# Upload validator API routes
scp -r app/api/validator $VPS_HOST:$VPS_PATH/app/api/
scp -r app/validator $VPS_HOST:$VPS_PATH/app/

# Upload Python script
scp scripts/ieee_login.py $VPS_HOST:$VPS_PATH/scripts/

# Upload new components
scp components/dashboard/HeaderImage.tsx $VPS_HOST:$VPS_PATH/components/dashboard/
scp components/dashboard/UserTotals.tsx $VPS_HOST:$VPS_PATH/components/dashboard/

# Upload committee lib
scp lib/committee.ts $VPS_HOST:$VPS_PATH/lib/

# Upload images
scp public/18943d8f53eaac950f6eb00e1a49ac55-removebg-preview.png $VPS_HOST:$VPS_PATH/public/ 2>/dev/null || true

echo "Files uploaded. Now SSH to VPS and run:"
echo "  cd /var/www/ieee-treasurer"
echo "  npm run build"
echo "  pm2 restart ieee-treasurer"
