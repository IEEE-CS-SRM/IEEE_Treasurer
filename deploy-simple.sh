#!/bin/bash
# Simple deployment: build and rsync dist/ to VPS
# Usage: ./deploy-simple.sh

set -e

PROJECT_DIR="/Users/mrstark/Desktop/Code PlayGround/IEEE/IEEE_Treasurer"
VPS_HOST="root@65.20.84.46"
VPS_DEST="/opt"

echo "🚀 Building and deploying..."

cd "$PROJECT_DIR"

echo "📦 Building application..."
npm run build -s

echo "📤 Syncing dist/ to VPS..."
rsync -avz dist/ "$VPS_HOST:$VPS_DEST/"

echo "✅ Deployment complete!"
