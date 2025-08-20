# API Setup Guide for OrbitAI

## 🚀 Quick Start (No API Keys Required!)

The app works out of the box with FREE real-time cryptocurrency data! No setup needed for basic functionality.

## 📋 Optional API Configuration

### OpenAI API Key (For Enhanced AI Responses)

#### Method 1: Environment Variable (Recommended for Production)

1. **Create/Edit `.env.local` file** in the root directory:
```bash
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxx
```

2. **Restart your development server**:
```bash
npm run dev
# or
pnpm dev
```

3. **The app will automatically use the key from the environment**

#### Method 2: Browser Settings (For Testing)

1. Open the Luna AI Chat
2. Click the Settings icon (⚙️)
3. Enter your OpenAI API key
4. Click "Test" to verify
5. Click "Save Settings"

### 🔒 Security Best Practices

1. **Never commit `.env.local` to git** (it's already in .gitignore)
2. **Never share your API keys publicly**
3. **Rotate keys regularly**
4. **Use environment variables for production**

### 🎯 What Works Without API Keys

✅ **Real-time cryptocurrency prices** (via Binance, CoinCap.io)
✅ **Technical indicators** (RSI, MACD, Bollinger Bands, etc.)
✅ **Fear & Greed Index**
✅ **Historical price data**
✅ **Market cap and volume data**
✅ **Basic chat responses**

### 🤖 What OpenAI Enables

- Intelligent conversational responses
- Complex market analysis explanations
- Natural language understanding
- Personalized trading insights
- Advanced pattern recognition descriptions

## 📊 Free Data Sources Used

The app automatically uses these FREE APIs (no authentication required):

1. **Binance Public API** - Real-time prices, no rate limits
2. **CoinCap.io** - Market data, completely free
3. **CoinGecko** - Public endpoints, 10-50 calls/minute
4. **Alternative.me** - Fear & Greed Index
5. **CryptoCompare** - Additional fallback

## 🛠️ Troubleshooting

### OpenAI Key Not Working?

1. Check if the key starts with `sk-proj-` or `sk-`
2. Ensure no extra spaces or quotes
3. Verify the key hasn't been revoked
4. Check OpenAI account has credits

### Real-time Prices Not Loading?

The app automatically falls back between multiple free APIs. If all fail:
- Check your internet connection
- Wait a moment (rate limits reset quickly)
- The app will show estimated/cached data

## 📝 Environment Variables Reference

```bash
# .env.local

# Required for AI responses (optional for app to work)
OPENAI_API_KEY=your_key_here

# Optional - for higher rate limits
NEXT_PUBLIC_COINGECKO_API_KEY=your_key_here  # Not needed!
```

## 🚨 Important Notes

- The app is **fully functional without any API keys**
- OpenAI is the only API that significantly enhances functionality
- All crypto data comes from free, public APIs
- Keys are stored locally and never sent to external servers
- The app has automatic fallback for all data sources

## 💡 Tips

1. Start using the app without any keys to test it out
2. Add OpenAI key only if you want enhanced AI conversations
3. The free APIs are sufficient for most use cases
4. CoinGecko Pro key is only needed for heavy usage (>50 requests/minute)

## 🆘 Need Help?

- Check the browser console for detailed error messages
- Ensure you're using the latest version of the code
- API keys should not contain quotes or extra characters
- For OpenAI issues, check your usage at platform.openai.com