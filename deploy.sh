#!/bin/bash
# Deploy to VPS using rsync
# Builds locally and syncs to VPS

set -e

PROJECT_DIR="/Users/mrstark/Desktop/Code PlayGround/IEEE/IEEE_Treasurer"
VPS_HOST="root@65.20.84.46"
VPS_DEST="/var/www/ieee-treasurer"

echo "🚀 Building and deploying IEEE Treasurer Portal..."

cd "$PROJECT_DIR"

echo "📦 Building application..."
npm run build -s

echo "📤 Syncing files to VPS..."
# Sync project files (excluding unnecessary files)
rsync -avz --progress \
  --exclude 'node_modules' \
  --exclude '.git' \
  --exclude '.next' \
  --exclude '.env.local' \
  --exclude 'ieee_cookie.txt' \
  --exclude '*.log' \
  --exclude '.DS_Store' \
  "$PROJECT_DIR/" "$VPS_HOST:$VPS_DEST/"

echo "📦 Installing dependencies on VPS (including dev dependencies for build)..."
ssh "$VPS_HOST" "cd $VPS_DEST && npm install"

echo "🔨 Building on VPS (required for Next.js)..."
ssh "$VPS_HOST" "cd $VPS_DEST && npm run build"

echo "🔄 Restarting PM2..."
ssh "$VPS_HOST" "cd $VPS_DEST && pm2 restart ieee-treasurer"

echo "✅ Checking status..."
ssh "$VPS_HOST" "pm2 status ieee-treasurer && pm2 logs ieee-treasurer --lines 10 --nostream"

echo ""
echo "✅ Deployment complete!"
echo "🌐 Visit: https://treasurer.ieeecssrm.in"
