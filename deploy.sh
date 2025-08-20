#!/bin/bash

# OrbitAI Deployment Script for Vercel
# This script helps deploy OrbitAI with proper security checks

echo "🚀 OrbitAI Deployment Script"
echo "============================"
echo ""

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if .env.local exists and warn user
if [ -f ".env.local" ]; then
    echo -e "${YELLOW}⚠️  Warning: .env.local file detected${NC}"
    echo "   Ensuring it's not committed to git..."
    
    # Check if .env.local is in git
    if git ls-files --error-unmatch .env.local 2>/dev/null; then
        echo -e "${RED}❌ ERROR: .env.local is tracked by git!${NC}"
        echo "   Remove it with: git rm --cached .env.local"
        exit 1
    else
        echo -e "${GREEN}✅ .env.local is properly ignored${NC}"
    fi
else
    echo -e "${YELLOW}ℹ️  No .env.local file found (this is fine for deployment)${NC}"
fi

echo ""

# Check for exposed API keys in committed files
echo "🔍 Checking for exposed API keys..."
if git grep -q "sk-proj" 2>/dev/null; then
    echo -e "${RED}❌ ERROR: Found potential API key in committed files!${NC}"
    echo "   Run: git grep 'sk-proj' to find the file"
    echo "   Remove the key and commit the change before deploying"
    exit 1
else
    echo -e "${GREEN}✅ No API keys found in repository${NC}"
fi

echo ""

# Check if Vercel CLI is installed
echo "🔧 Checking Vercel CLI..."
if ! command -v vercel &> /dev/null; then
    echo -e "${YELLOW}Vercel CLI not found. Installing...${NC}"
    npm i -g vercel
else
    echo -e "${GREEN}✅ Vercel CLI is installed${NC}"
fi

echo ""

# Build the project locally first to catch errors
echo "🏗️  Testing build locally..."
if npm run build; then
    echo -e "${GREEN}✅ Build successful${NC}"
else
    echo -e "${RED}❌ Build failed. Fix errors before deploying.${NC}"
    exit 1
fi

echo ""

# Deploy to Vercel
echo "🚀 Ready to deploy to Vercel!"
echo ""
echo -e "${YELLOW}IMPORTANT REMINDERS:${NC}"
echo "1. You'll be prompted to link/create a Vercel project"
echo "2. After deployment, go to Vercel Dashboard to add environment variables:"
echo "   - Name: OPENAI_API_KEY"
echo "   - Value: Your OpenAI API key"
echo "   - Environment: Production, Preview, Development"
echo ""
echo "Press Enter to continue with deployment, or Ctrl+C to cancel..."
read

# Deploy
echo "📦 Deploying to Vercel..."
vercel --prod

echo ""
echo -e "${GREEN}🎉 Deployment complete!${NC}"
echo ""
echo "Next steps:"
echo "1. Go to your Vercel Dashboard"
echo "2. Navigate to Project Settings → Environment Variables"
echo "3. Add OPENAI_API_KEY with your API key value"
echo "4. Redeploy from Vercel Dashboard to apply environment variables"
echo ""
echo "Your app will be available at the URL shown above!"