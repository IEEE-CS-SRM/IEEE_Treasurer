#!/bin/bash
# Deploy to VPS using rsync
# This script builds the project and syncs it to the VPS

set -e

PROJECT_DIR="/Users/mrstark/Desktop/Code PlayGround/IEEE/IEEE_Treasurer"
VPS_HOST="root@65.20.84.46"
VPS_DEST="/var/www/ieee-treasurer"

echo "🚀 Building and deploying IEEE Treasurer Portal..."

# Navigate to project directory
cd "$PROJECT_DIR"

echo "📦 Building application..."
npm run build

echo "📤 Syncing files to VPS..."
# Sync the entire project (excluding node_modules, .git, etc.)
rsync -avz --progress \
  --exclude 'node_modules' \
  --exclude '.git' \
  --exclude '.next' \
  --exclude '.env.local' \
  --exclude 'ieee_cookie.txt' \
  --exclude '*.log' \
  "$PROJECT_DIR/" "$VPS_HOST:$VPS_DEST/"

echo "📦 Installing dependencies on VPS..."
ssh "$VPS_HOST" "cd $VPS_DEST && npm install --production"

echo "🔨 Building on VPS..."
ssh "$VPS_HOST" "cd $VPS_DEST && npm run build"

echo "🔄 Restarting PM2..."
ssh "$VPS_HOST" "cd $VPS_DEST && pm2 restart ieee-treasurer"

echo "✅ Checking status..."
ssh "$VPS_HOST" "pm2 status ieee-treasurer"

echo ""
echo "✅ Deployment complete!"
echo "🌐 Visit: https://treasurer.ieeecssrm.in"
