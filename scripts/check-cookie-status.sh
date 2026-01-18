#!/bin/bash
# Check cookie status and refresh if needed

PROJECT_DIR="/var/www/ieee-treasurer"
COOKIE_FILE="$PROJECT_DIR/ieee_cookie.txt"

if [ ! -f "$COOKIE_FILE" ]; then
    echo "❌ Cookie file not found: $COOKIE_FILE"
    echo "🔄 Refreshing cookie..."
    cd "$PROJECT_DIR"
    IEEE_USERNAME='ha1487@srmist.edu.in' IEEE_PASSWORD='Harsh@954' python3 scripts/ieee_login.py
    exit 0
fi

# Check cookie age
COOKIE_AGE_HOURS=$(($(($(date +%s) - $(stat -c %Y "$COOKIE_FILE"))) / 3600))

if [ $COOKIE_AGE_HOURS -gt 5 ]; then
    echo "⚠️  Cookie is $COOKIE_AGE_HOURS hours old (expires at 6 hours)"
    echo "🔄 Refreshing cookie..."
    cd "$PROJECT_DIR"
    IEEE_USERNAME='ha1487@srmist.edu.in' IEEE_PASSWORD='Harsh@954' python3 scripts/ieee_login.py
else
    echo "✅ Cookie is fresh ($COOKIE_AGE_HOURS hours old)"
fi
