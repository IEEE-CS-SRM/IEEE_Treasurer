#!/bin/bash

# Admin Page Deployment Script for Vercel
# This script deploys the admin page as a separate Vercel project

set -e

echo "🚀 Deploying PrintX Admin to Vercel..."

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI is not installed."
    echo "📦 Installing Vercel CLI..."
    npm install -g vercel
fi

# Check if user is logged in to Vercel
if ! vercel whoami &> /dev/null; then
    echo "🔐 Please log in to Vercel..."
    vercel login
fi

# Deploy admin page as a separate project
echo "📤 Deploying admin page..."
vercel --prod --name printx-admin --config vercel-admin.json

echo "✅ Admin page deployed successfully!"
echo "🌐 Your admin page is now live at the URL shown above."


