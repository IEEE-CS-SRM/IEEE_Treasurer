#!/bin/bash

# IEEE Treasurer Portal - VPS Deployment Script
# This script deploys the Next.js application to your VPS

set -e

echo "🚀 Starting deployment..."

# Configuration
APP_NAME="ieee-treasurer"
APP_DIR="/var/www/${APP_NAME}"
REPO_URL="https://github.com/StarkAg/IEEE_Treasurer.git"
BRANCH="main"
NODE_VERSION="18"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if running as root
if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}Please run as root or use sudo${NC}"
    exit 1
fi

# Install Node.js if not present
if ! command -v node &> /dev/null; then
    echo -e "${YELLOW}Installing Node.js ${NODE_VERSION}...${NC}"
    curl -fsSL https://deb.nodesource.com/setup_${NODE_VERSION}.x | bash -
    apt-get install -y nodejs
fi

# Install PM2 if not present
if ! command -v pm2 &> /dev/null; then
    echo -e "${YELLOW}Installing PM2...${NC}"
    npm install -g pm2
fi

# Install nginx if not present
if ! command -v nginx &> /dev/null; then
    echo -e "${YELLOW}Installing Nginx...${NC}"
    apt-get update
    apt-get install -y nginx
fi

# Create app directory if it doesn't exist
if [ ! -d "$APP_DIR" ]; then
    echo -e "${YELLOW}Creating app directory...${NC}"
    mkdir -p "$APP_DIR"
fi

# Clone or pull repository
if [ -d "$APP_DIR/.git" ]; then
    echo -e "${YELLOW}Pulling latest changes...${NC}"
    cd "$APP_DIR"
    git pull origin "$BRANCH"
else
    echo -e "${YELLOW}Cloning repository...${NC}"
    git clone -b "$BRANCH" "$REPO_URL" "$APP_DIR"
    cd "$APP_DIR"
fi

# Install dependencies
echo -e "${YELLOW}Installing dependencies...${NC}"
npm ci --production

# Check if .env.local exists
if [ ! -f "$APP_DIR/.env.local" ]; then
    echo -e "${RED}.env.local file not found!${NC}"
    echo -e "${YELLOW}Please create .env.local with the following variables:${NC}"
    echo "NEXT_PUBLIC_SUPABASE_URL=your_supabase_url"
    echo "NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key"
    echo "DEMO_MODE=false"
    exit 1
fi

# Build the application
echo -e "${YELLOW}Building application...${NC}"
npm run build

# Create PM2 ecosystem file if it doesn't exist
if [ ! -f "$APP_DIR/ecosystem.config.js" ]; then
    cat > "$APP_DIR/ecosystem.config.js" << EOF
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
      PORT: 3002
    }
  }]
}
EOF
fi

# Restart PM2 process
echo -e "${YELLOW}Starting/restarting application...${NC}"
pm2 restart ecosystem.config.js || pm2 start ecosystem.config.js
pm2 save

# Setup Nginx configuration (only if not exists, to avoid conflicts with existing projects)
if [ ! -f "/etc/nginx/sites-available/${APP_NAME}" ]; then
    echo -e "${YELLOW}Setting up Nginx configuration...${NC}"
    cat > "/etc/nginx/sites-available/${APP_NAME}" << EOF
server {
    listen 80;
    server_name treasurer.gradex.bond ieee-treasurer.local;

    location / {
        proxy_pass http://localhost:3002;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF
    echo -e "${GREEN}Nginx configuration created at /etc/nginx/sites-available/${APP_NAME}${NC}"
    echo -e "${YELLOW}To enable this site, manually link it:${NC}"
    echo -e "${YELLOW}  ln -s /etc/nginx/sites-available/${APP_NAME} /etc/nginx/sites-enabled/${APP_NAME}${NC}"
    echo -e "${YELLOW}  nginx -t && systemctl reload nginx${NC}"
else
    echo -e "${GREEN}Nginx configuration already exists at /etc/nginx/sites-available/${APP_NAME}${NC}"
fi

# Test nginx config if we can
if nginx -t 2>/dev/null; then
    echo -e "${GREEN}Nginx configuration is valid${NC}"
else
    echo -e "${YELLOW}Note: Please manually test Nginx config after enabling the site${NC}"
fi

echo -e "${GREEN}✅ Deployment complete!${NC}"
echo -e "${GREEN}Application is running on port 3002${NC}"
echo -e "${YELLOW}Access the app at: http://65.20.84.46:3002${NC}"
echo -e "${YELLOW}Or configure a domain/subdomain in Nginx${NC}"
echo ""
echo -e "${YELLOW}To enable Nginx proxy (optional):${NC}"
echo -e "${YELLOW}  ln -s /etc/nginx/sites-available/${APP_NAME} /etc/nginx/sites-enabled/${APP_NAME}${NC}"
echo -e "${YELLOW}  nginx -t && systemctl reload nginx${NC}"
echo ""
echo -e "${YELLOW}To check application status: pm2 status${NC}"
echo -e "${YELLOW}To view logs: pm2 logs ${APP_NAME}${NC}"
