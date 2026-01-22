#!/bin/bash
# Fix Nginx conflicting server name warnings
# Run this to clean up duplicate Nginx configurations

set -e

echo "🔍 Checking for Nginx configuration conflicts..."
echo ""

# List all Nginx configs
echo "📋 Nginx sites available:"
ls -la /etc/nginx/sites-available/ | grep -E 'treasurer|gradex|65.20'

echo ""
echo "📋 Nginx sites enabled:"
ls -la /etc/nginx/sites-enabled/ | grep -E 'treasurer|gradex|65.20'

echo ""
echo "🔍 Searching for 'treasurer.ieeecssrm.in' in configs:"
grep -r "treasurer.ieeecssrm.in" /etc/nginx/sites-available/ /etc/nginx/sites-enabled/ 2>/dev/null | grep -v "^Binary" || echo "   Not found"

echo ""
echo "🔍 Searching for server_name entries on port 80:"
grep -r "server_name.*65.20.84.46\|server_name.*treasurer" /etc/nginx/sites-available/ /etc/nginx/sites-enabled/ 2>/dev/null | grep -v "^Binary" || echo "   Not found"

echo ""
echo "💡 To fix conflicts:"
echo "   1. Review the configs above"
echo "   2. Remove or disable duplicate server_name entries"
echo "   3. Keep only one config active per domain"
echo ""
echo "Example commands to check:"
echo "   cat /etc/nginx/sites-enabled/* | grep -A 5 'server_name'"
echo ""
echo "To disable a conflicting site:"
echo "   sudo rm /etc/nginx/sites-enabled/conflicting-config-name"
echo "   sudo nginx -t && sudo systemctl reload nginx"
