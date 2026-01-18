# VPS Deployment Commands

Since the repository is private, use these commands directly on your VPS:

## Option 1: Clone and Deploy (Recommended)

Run these commands on your VPS (you're already connected):

```bash
# Clone the repository
cd /var/www
git clone https://github.com/StarkAg/IEEE_Treasurer.git ieee-treasurer
cd ieee-treasurer

# Create environment file
cat > .env.local << 'EOF'
NEXT_PUBLIC_SUPABASE_URL=https://pgghuorphotttadqsiac.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBnZ2h1b3JwaG90dHRhZHFzaWFjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYzNDA4MjUsImV4cCI6MjA4MTkxNjgyNX0.7m7TiaWgVW39wPJOEAYegUkGZafdRXoOmsOwchzD_2w
DEMO_MODE=false
EOF

# Install dependencies
npm install --production

# Build the application
npm run build

# Create PM2 config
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
      PORT: 3002
    }
  }]
}
EOF

# Start with PM2
pm2 start ecosystem.config.js
pm2 save

# Check status
pm2 status
```

## Option 2: Run deploy-direct.sh from repo

If you've already cloned, just run the deployment script:

```bash
cd /var/www/ieee-treasurer
bash deploy-direct.sh
```

## Access Your Application

Once deployed, access at:
- **URL:** http://65.20.84.46:3002
- **Status:** `pm2 status`
- **Logs:** `pm2 logs ieee-treasurer`
