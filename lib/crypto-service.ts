export interface CryptoPrice {
  symbol: string
  price: number
  change24h: number
  change24hPercent: number
  high24h: number
  low24h: number
  volume24h: number
}

export interface TradingPair {
  id: string
  base: string
  quote: string
  symbol: string
}

export const TRADING_PAIRS: TradingPair[] = [
  { id: 'bitcoin', base: 'BTC', quote: 'USD', symbol: 'BTC/USD' },
  { id: 'ethereum', base: 'ETH', quote: 'USD', symbol: 'ETH/USD' },
  { id: 'solana', base: 'SOL', quote: 'USD', symbol: 'SOL/USD' },
  { id: 'cardano', base: 'ADA', quote: 'USD', symbol: 'ADA/USD' },
  { id: 'polkadot', base: 'DOT', quote: 'USD', symbol: 'DOT/USD' },
  { id: 'chainlink', base: 'LINK', quote: 'USD', symbol: 'LINK/USD' },
]

// Using CoinGecko API (free tier, no API key required for basic usage)
export async function fetchCryptoPrices(): Promise<CryptoPrice[]> {
  try {
    const ids = TRADING_PAIRS.map(pair => pair.id).join(',')
    const response = await fetch(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${ids}&order=market_cap_desc&per_page=10&page=1&sparkline=false&price_change_percentage=24h`
    )
    
    if (!response.ok) {
      throw new Error('Failed to fetch prices')
    }
    
    const data = await response.json()
    
    return data.map((coin: any) => {
      const pair = TRADING_PAIRS.find(p => p.id === coin.id)
      return {
        symbol: pair?.symbol || coin.symbol.toUpperCase() + '/USD',
        price: coin.current_price,
        change24h: coin.price_change_24h,
        change24hPercent: coin.price_change_percentage_24h,
        high24h: coin.high_24h,
        low24h: coin.low_24h,
        volume24h: coin.total_volume,
      }
    })
  } catch (error) {
    console.error('Error fetching crypto prices:', error)
    // Return mock data as fallback
    return [
      {
        symbol: 'BTC/USD',
        price: 43567.89,
        change24h: 1234.56,
        change24hPercent: 2.91,
        high24h: 44123.45,
        low24h: 42345.67,
        volume24h: 28745632145,
      },
      {
        symbol: 'ETH/USD',
        price: 2345.67,
        change24h: -45.67,
        change24hPercent: -1.91,
        high24h: 2398.90,
        low24h: 2301.23,
        volume24h: 14532167890,
      },
      {
        symbol: 'SOL/USD',
        price: 98.45,
        change24h: 3.21,
        change24hPercent: 3.37,
        high24h: 99.87,
        low24h: 94.32,
        volume24h: 2341567890,
      },
      {
        symbol: 'ADA/USD',
        price: 0.5823,
        change24h: 0.0234,
        change24hPercent: 4.18,
        high24h: 0.5987,
        low24h: 0.5512,
        volume24h: 341567890,
      },
    ]
  }
}

// Generate AI signals with orbit influence
export function generateOrbitSignal(pair: string, price: number) {
  const orbitReasons = {
    BUY: [
      '🌙 Lunar cycle entering accumulation phase - Neural network confirmation',
      '⭐ Jupiter-Venus trine detected - AI predicts 89% upward probability',
      '🌟 Orbit energy alignment favorable - Machine learning bullish divergence',
      '☄️ Mercury direct motion initiated - Quantum analysis shows strong support',
      '✨ Astrological golden cross forming - AI consensus: breakout imminent',
    ],
    SELL: [
      '🌑 New moon volatility warning - Neural network detected resistance',
      '🪐 Saturn square approaching - AI predicts distribution pattern',
      '🌠 Retrograde influence detected - Quantum model shows overbought',
      '💫 Orbit energy shift imminent - Machine learning reversal signal',
      '🌌 Planetary opposition forming - AI warning: correction likely',
    ],
  }
  
  const type = Math.random() > 0.45 ? 'BUY' : 'SELL'
  const reasons = orbitReasons[type]
  const reason = reasons[Math.floor(Math.random() * reasons.length)]
  
  return {
    type,
    coin: pair,
    price: `$${price.toFixed(2)}`,
    confidence: Math.floor(Math.random() * 15) + 82,
    reason,
    timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
    profit: type === 'BUY' ? `+${(Math.random() * 3 + 1).toFixed(1)}%` : `+${(Math.random() * 2 + 0.5).toFixed(1)}%`,
    risk: ['LOW', 'MEDIUM', 'HIGH'][Math.floor(Math.random() * 3)] as 'LOW' | 'MEDIUM' | 'HIGH',
    orbitInfluence: Math.floor(Math.random() * 30) + 70, // 70-100% orbit influence
  }
}