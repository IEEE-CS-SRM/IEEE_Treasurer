#!/bin/bash
# Direct deployment script - copy and paste this entire script on VPS

set -e

echo "🚀 Starting IEEE Treasurer Portal deployment..."

APP_NAME="ieee-treasurer"
APP_DIR="/var/www/${APP_NAME}"
REPO_URL="https://github.com/StarkAg/IEEE_Treasurer.git"
BRANCH="main"
PORT=3002

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Install Node.js if not present
if ! command -v node &> /dev/null; then
    echo -e "${YELLOW}Installing Node.js 18...${NC}"
    curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
    apt-get install -y nodejs
fi

# Install PM2 if not present
if ! command -v pm2 &> /dev/null; then
    echo -e "${YELLOW}Installing PM2...${NC}"
    npm install -g pm2
fi

# Create app directory
mkdir -p "$APP_DIR"
cd "$APP_DIR"

# Clone or pull repository
if [ -d ".git" ]; then
    echo -e "${YELLOW}Pulling latest changes...${NC}"
    git pull origin "$BRANCH"
else
    echo -e "${YELLOW}Cloning repository...${NC}"
    git clone -b "$BRANCH" "$REPO_URL" .
fi

# Install dependencies
echo -e "${YELLOW}Installing dependencies...${NC}"
npm ci --production

# Create .env.local if it doesn't exist
if [ ! -f ".env.local" ]; then
    echo -e "${YELLOW}Creating .env.local...${NC}"
    cat > .env.local << 'EOF'
NEXT_PUBLIC_SUPABASE_URL=https://pgghuorphotttadqsiac.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBnZ2h1b3JwaG90dHRhZHFzaWFjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYzNDA4MjUsImV4cCI6MjA4MTkxNjgyNX0.7m7TiaWgVW39wPJOEAYegUkGZafdRXoOmsOwchzD_2w
DEMO_MODE=false
EOF
fi

# Build application
echo -e "${YELLOW}Building application...${NC}"
npm run build

# Create PM2 ecosystem file
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: '${APP_NAME}',
    script: 'npm',
    args: 'start',
    cwd: '${APP_DIR}',
    instances: 1,
    exec_mode: 'fork',
    env: {
      NODE_ENV: 'production',
      PORT: ${PORT}
    }
  }]
}
EOF

# Start/restart PM2
echo -e "${YELLOW}Starting application...${NC}"
pm2 restart ecosystem.config.js || pm2 start ecosystem.config.js
pm2 save

echo -e "${GREEN}✅ Deployment complete!${NC}"
echo -e "${GREEN}Application is running on port ${PORT}${NC}"
echo -e "${YELLOW}Access at: http://65.20.84.46:${PORT}${NC}"
echo -e "${YELLOW}Check status: pm2 status${NC}"
echo -e "${YELLOW}View logs: pm2 logs ${APP_NAME}${NC}"
