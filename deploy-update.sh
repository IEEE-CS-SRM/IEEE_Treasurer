#!/bin/bash
# Quick update script for VPS deployment

echo "🚀 Updating IEEE Treasurer Portal on VPS..."

VPS_IP="65.20.84.46"
VPS_USER="root"

echo "📝 Run these commands on your VPS:"
echo ""
echo "ssh $VPS_USER@$VPS_IP"
echo "cd /var/www/ieee-treasurer"
echo "git pull origin main"
echo "npm install"
echo "npm run build"
echo "pm2 restart ieee-treasurer"
echo "pm2 logs ieee-treasurer --lines 20"
echo ""
echo "Or run this one-liner:"
echo "ssh $VPS_USER@$VPS_IP 'cd /var/www/ieee-treasurer && git pull origin main && npm install && npm run build && pm2 restart ieee-treasurer'"
