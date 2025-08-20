# 🚀 OrbitAI Deployment Guide - Vercel

This guide walks you through deploying OrbitAI on Vercel with secure API key management.

## Prerequisites

- GitHub account with your OrbitAI repository
- Vercel account (free tier works)
- OpenAI API key from [platform.openai.com](https://platform.openai.com/api-keys)

## Step 1: Prepare Your Repository

1. **Ensure `.env.local` is in `.gitignore`** (CRITICAL for security)
   ```bash
   # Check if .env.local is ignored
   cat .gitignore | grep .env.local
   ```

2. **Commit your latest changes**
   ```bash
   git add .
   git commit -m "Prepare for Vercel deployment"
   git push origin main
   ```

## Step 2: Deploy to Vercel

### Option A: Deploy via Vercel Dashboard (Recommended)

1. **Go to [vercel.com](https://vercel.com) and sign in**

2. **Click "Add New Project"**

3. **Import your GitHub repository**
   - Select your OrbitAI/cosmicAI repository
   - Vercel will auto-detect Next.js configuration

4. **Configure Environment Variables** (MOST IMPORTANT STEP)
   - Before clicking "Deploy", expand "Environment Variables"
   - Add the following variable:
     ```
     Name: OPENAI_API_KEY
     Value: [Your OpenAI API key]
     Environment: Production, Preview, Development
     ```
   - Click "Add"

5. **Click "Deploy"**
   - Vercel will build and deploy your application
   - This takes 2-3 minutes

### Option B: Deploy via Vercel CLI

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy with environment variables**
   ```bash
   vercel --prod
   ```
   
4. **Set environment variables via CLI**
   ```bash
   vercel env add OPENAI_API_KEY production
   # Paste your API key when prompted
   ```

## Step 3: Verify Deployment Security

### ✅ Security Checklist

1. **API Key is NOT in your repository**
   ```bash
   # This should return nothing
   git grep "sk-proj"
   ```

2. **Environment variable is set in Vercel**
   - Go to your project on Vercel Dashboard
   - Navigate to Settings → Environment Variables
   - Confirm `OPENAI_API_KEY` is listed (value hidden)

3. **Test the deployment**
   - Visit your deployment URL: `https://your-app.vercel.app`
   - Navigate to Luna Chat
   - Send a test message
   - Verify it works without requiring users to input API keys

## Step 4: Managing API Keys

### Rotating API Keys

If you need to update your OpenAI API key:

1. **Via Vercel Dashboard:**
   - Project Settings → Environment Variables
   - Click edit icon next to `OPENAI_API_KEY`
   - Update the value
   - Redeploy by clicking "Redeploy" on any deployment

2. **Via CLI:**
   ```bash
   vercel env rm OPENAI_API_KEY production
   vercel env add OPENAI_API_KEY production
   ```

### Adding Additional API Keys (Optional)

For enhanced features with paid API services:

```bash
# CoinGecko API (for more detailed crypto data)
vercel env add NEXT_PUBLIC_COINGECKO_API_KEY production

# CoinMarketCap API (for professional crypto data)
vercel env add NEXT_PUBLIC_COINMARKETCAP_API_KEY production
```

## Step 5: Custom Domain (Optional)

1. **In Vercel Dashboard:**
   - Go to your project
   - Navigate to Settings → Domains
   - Add your custom domain (e.g., `orbitai.com`)
   - Follow DNS configuration instructions

2. **SSL Certificate:**
   - Vercel automatically provisions SSL certificates
   - HTTPS is enabled by default

## Step 6: Monitoring & Logs

### View Function Logs
- Dashboard → Functions tab
- Monitor API route performance
- Check for errors in `/api/chat` endpoint

### Set Up Alerts (Optional)
1. Go to Project Settings → Integrations
2. Add monitoring tools like:
   - Sentry for error tracking
   - LogRocket for session replay
   - DataDog for performance monitoring

## Troubleshooting

### Issue: "Server API key not configured" error

**Solution:**
1. Verify environment variable is set in Vercel
2. Redeploy the application
3. Check function logs for errors

### Issue: Rate limit errors from OpenAI

**Solution:**
1. Implement caching for repeated queries
2. Consider upgrading OpenAI plan
3. Add request throttling in production

### Issue: Build fails on Vercel

**Solution:**
```bash
# Test build locally first
npm run build

# Check for TypeScript errors
npm run type-check

# Ensure all dependencies are in package.json
npm install --save [any missing packages]
```

### Issue: API routes not working

**Solution:**
1. Check Vercel function logs
2. Verify route exports: `export async function POST`
3. Ensure proper Next.js 13+ app directory structure

## Security Best Practices

### 🔒 DO's
- ✅ Store API keys in Vercel environment variables
- ✅ Use server-side API routes for sensitive operations
- ✅ Regularly rotate API keys
- ✅ Monitor API usage in OpenAI dashboard
- ✅ Set spending limits on OpenAI account

### ❌ DON'Ts
- ❌ Never commit API keys to Git
- ❌ Don't expose API keys in client-side code
- ❌ Avoid hardcoding keys in any files
- ❌ Don't share Vercel environment variable screenshots

## Production Optimizations

### 1. Enable Caching
```typescript
// In app/api/chat/route.ts
export const runtime = 'edge' // Use edge runtime for better performance
export const dynamic = 'force-dynamic' // Ensure fresh data
```

### 2. Set Function Timeouts
Already configured in `vercel.json`:
- Chat endpoint: 30 seconds max
- Other API routes: 10 seconds max

### 3. Add Rate Limiting (Recommended)

Install rate limiting:
```bash
npm install @vercel/kv limiter
```

Update your API route:
```typescript
import { Ratelimit } from '@upstash/ratelimit'
import { kv } from '@vercel/kv'

const ratelimit = new Ratelimit({
  redis: kv,
  limiter: Ratelimit.slidingWindow(10, '1 m'), // 10 requests per minute
})
```

## Costs & Limits

### Vercel Free Tier
- ✅ Sufficient for OrbitAI
- 100GB bandwidth/month
- 100 hours function execution/month
- Unlimited static requests

### OpenAI API Costs
- GPT-4 Turbo: ~$0.01 per 1K tokens
- Average chat message: ~500-1000 tokens
- Estimate: ~$0.01-0.02 per Luna AI interaction

### Cost Optimization Tips
1. Cache frequent queries
2. Implement user authentication to track usage
3. Set monthly spending limits in OpenAI dashboard
4. Use GPT-3.5-turbo for non-critical queries

## Next Steps

After successful deployment:

1. **Test all features:**
   - [ ] Luna AI chat functionality
   - [ ] Astro charts rendering
   - [ ] Real-time crypto data
   - [ ] Navigation between pages

2. **Set up monitoring:**
   - [ ] Enable Vercel Analytics
   - [ ] Set up error tracking
   - [ ] Monitor API usage

3. **Optimize performance:**
   - [ ] Enable ISR for static pages
   - [ ] Implement API response caching
   - [ ] Add loading states for better UX

## Support

- **Vercel Issues:** [vercel.com/support](https://vercel.com/support)
- **OpenAI API:** [platform.openai.com/docs](https://platform.openai.com/docs)
- **OrbitAI Updates:** Check repository for latest features

---

🎉 **Congratulations!** Your OrbitAI platform is now live with secure API key management.

Remember: Your OpenAI API key is now safely stored server-side. Users can enjoy Luna AI without any configuration!