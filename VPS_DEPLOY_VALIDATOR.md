# VPS Deployment Guide with IEEE Validator

## Quick Deploy to VPS

### Step 1: SSH into VPS
```bash
ssh root@65.20.84.46
# Password: P)3bxvdQ4}KApjXy
```

### Step 2: Navigate to Project Directory
```bash
cd /var/www/ieee-treasurer
```

### Step 3: Pull Latest Changes
```bash
git pull origin main
```

### Step 4: Install Python Dependencies (for cookie refresh)
```bash
# Install Python 3 and pip if not already installed
apt-get update
apt-get install -y python3 python3-pip

# Install Playwright (required for cookie refresh)
pip3 install playwright

# Install Playwright browsers
playwright install chromium

# Or if you get permission errors:
python3 -m playwright install chromium
```

### Step 5: Create/Update Environment File
```bash
cd /var/www/ieee-treasurer
cat > .env.local << 'EOF'
NEXT_PUBLIC_SUPABASE_URL=https://pgghuorphotttadqsiac.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBnZ2h1b3JwaG90dHRhZHFzaWFjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYzNDA4MjUsImV4cCI6MjA4MTkxNjgyNX0.7m7TiaWgVW39wPJOEAYegUkGZafdRXoOmsOwchzD_2w
DEMO_MODE=false
IEEE_USERNAME=ha1487@srmist.edu.in
IEEE_PASSWORD=Harsh@954
PYTHON_PATH=python3
EOF
```

### Step 6: Make Cookie Refresh Script Executable
```bash
chmod +x scripts/ieee_login.py
```

### Step 7: Rebuild and Restart Application
```bash
cd /var/www/ieee-treasurer

# Install new dependencies (if any)
npm install

# Rebuild the application
npm run build

# Restart with PM2
pm2 restart ieee-treasurer

# Check status
pm2 status
pm2 logs ieee-treasurer --lines 50
```

### Step 8: Verify Deployment
- Check if app is running: `pm2 status`
- View logs: `pm2 logs ieee-treasurer`
- Test validator: Visit `https://treasurer.ieeecssrm.in/validator`

## One-Line Update Command (if already deployed)
```bash
cd /var/www/ieee-treasurer && git pull origin main && npm install && npm run build && pm2 restart ieee-treasurer
```

## Troubleshooting

### If Playwright installation fails:
```bash
# Install system dependencies for Playwright
apt-get install -y libnss3 libnspr4 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libdbus-1-3 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libpango-1.0-0 libcairo2 libasound2

# Then retry playwright install
python3 -m playwright install chromium
```

### Check if Python script works:
```bash
cd /var/www/ieee-treasurer
python3 scripts/ieee_login.py
```

### View cookie file:
```bash
cat /var/www/ieee-treasurer/ieee_cookie.txt
```

## Security Notes

- The `.env.local` file on VPS contains credentials - keep it secure
- Only root/admin should have access to the environment file
- The cookie file (`ieee_cookie.txt`) is gitignored and won't be committed
