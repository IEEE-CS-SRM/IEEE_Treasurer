#!/bin/bash
# Helper script to deploy to VPS - run this locally

echo "🚀 Deploying IEEE Treasurer Portal to VPS..."

# VPS details
VPS_IP="65.20.84.46"
VPS_USER="root"
VPS_PASS="P)3bxvdQ4}KApjXy"

# Step 1: Copy deployment script
echo "📤 Copying deployment script..."
sshpass -p "$VPS_PASS" ssh -o StrictHostKeyChecking=no $VPS_USER@$VPS_IP 'bash -s' << 'ENDSSH'
wget -q https://raw.githubusercontent.com/StarkAg/IEEE_Treasurer/main/deploy.sh -O /tmp/deploy.sh
chmod +x /tmp/deploy.sh
mkdir -p /var/www/ieee-treasurer
cat > /var/www/ieee-treasurer/.env.local << 'EOF'
NEXT_PUBLIC_SUPABASE_URL=https://pgghuorphotttadqsiac.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBnZ2h1b3JwaG90dHRhZHFzaWFjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYzNDA4MjUsImV4cCI6MjA4MTkxNjgyNX0.7m7TiaWgVW39wPJOEAYegUkGZafdRXoOmsOwchzD_2w
DEMO_MODE=false
EOF
cd /var/www/ieee-treasurer && bash /tmp/deploy.sh
ENDSSH

if [ $? -eq 0 ]; then
    echo "✅ Deployment completed!"
    echo "🌐 Application should be running at: http://$VPS_IP:3002"
else
    echo "❌ Deployment failed. Please check the errors above."
    echo "💡 Try running manually on VPS: ssh root@$VPS_IP"
fi
