#!/bin/bash
# Quick deployment script for lanyard feature update
# Run this to deploy the latest changes to VPS

echo "🚀 Deploying Lanyard Feature Update to VPS..."

VPS_IP="65.20.84.46"
VPS_USER="root"
VPS_PASS="P)3bxvdQ4}KApjXy"

sshpass -p "$VPS_PASS" ssh -o StrictHostKeyChecking=no $VPS_USER@$VPS_IP << 'ENDSSH'
cd /var/www/ieee-treasurer

echo "📥 Pulling latest changes..."
git pull origin main

echo "📦 Installing dependencies (if any)..."
npm install

echo "🔨 Building application..."
npm run build

echo "🔄 Restarting PM2 process..."
pm2 restart ieee-treasurer

echo "✅ Checking status..."
pm2 status ieee-treasurer
pm2 logs ieee-treasurer --lines 10 --nostream

echo ""
echo "✅ Deployment complete!"
echo "🌐 Visit: https://treasurer.ieeecssrm.in/lanyard"
ENDSSH

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Deployment completed successfully!"
    echo "🌐 Lanyard feature is now live at: https://treasurer.ieeecssrm.in/lanyard"
else
    echo ""
    echo "❌ Deployment failed. Please check the errors above."
    echo "💡 Try running manually on VPS: ssh root@65.20.84.46"
fi
