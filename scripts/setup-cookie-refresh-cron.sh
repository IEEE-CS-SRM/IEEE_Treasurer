#!/bin/bash
# Setup cron job for 24/7 IEEE cookie refresh
# Run this on the VPS

PROJECT_DIR="/var/www/ieee-treasurer"
CRON_LOG="$PROJECT_DIR/cron-cookie-refresh.log"

# Create cron job that runs every 5 hours (before 6 hour expiration)
# This ensures cookie is always fresh
(crontab -l 2>/dev/null | grep -v "ieee_cookie_refresh"; echo "0 */5 * * * cd $PROJECT_DIR && IEEE_USERNAME='ha1487@srmist.edu.in' IEEE_PASSWORD='Harsh@954' python3 scripts/ieee_login.py >> $CRON_LOG 2>&1") | crontab -

echo "✅ Cron job set up for cookie refresh every 5 hours"
echo "📋 View cron jobs: crontab -l"
echo "📋 View logs: tail -f $CRON_LOG"
