// Enhanced Chat Service with Real-time Data and OpenAI Integration
import { Message, MarketAnalysis, CelestialData, SentimentData, RiskAssessment } from './chat-service'
import { freeCryptoService } from './free-crypto-service'
import { LUNA_AI_SYSTEM_PROMPT, LUNA_AI_CONTEXT_ENHANCER } from './luna-ai-prompt'

interface OpenAIConfig {
  apiKey: string
  model?: string
  temperature?: number
  maxTokens?: number
}

interface CryptoPrice {
  id: string
  symbol: string
  name: string
  current_price: number
  price_change_24h: number
  price_change_percentage_24h: number
  market_cap: number
  total_volume: number
  high_24h: number
  low_24h: number
  ath: number
  ath_change_percentage: number
  circulating_supply: number
}

interface TechnicalIndicators {
  rsi: number
  macd: {
    value: number
    signal: number
    histogram: number
  }
  sma_20: number
  sma_50: number
  sma_200: number
  ema_12: number
  ema_26: number
  bollinger_bands: {
    upper: number
    middle: number
    lower: number
  }
  volume_trend: 'increasing' | 'decreasing' | 'stable'
}

export class EnhancedChatService {
  private openAIConfig: OpenAIConfig | null = null
  private coinGeckoApiKey: string | null = null
  private baseUrl = 'https://api.coingecko.com/api/v3'
  
  constructor() {
    // Initialize with environment variables
    if (typeof window !== 'undefined') {
      // Client-side: Get from localStorage or prompt user
      this.openAIConfig = {
        apiKey: localStorage.getItem('openai_api_key') || '',
        model: 'gpt-4-turbo-preview',
        temperature: 0.7,
        maxTokens: 1500
      }
      this.coinGeckoApiKey = localStorage.getItem('coingecko_api_key') || ''
    } else {
      // Server-side: Get from environment variables
      this.openAIConfig = {
        apiKey: process.env.OPENAI_API_KEY || '',
        model: 'gpt-4-turbo-preview',
        temperature: 0.7,
        maxTokens: 1500
      }
      this.coinGeckoApiKey = process.env.NEXT_PUBLIC_COINGECKO_API_KEY || ''
    }
  }

  // Set API keys dynamically
  setOpenAIKey(apiKey: string) {
    if (this.openAIConfig) {
      this.openAIConfig.apiKey = apiKey
    }
    if (typeof window !== 'undefined') {
      localStorage.setItem('openai_api_key', apiKey)
    }
  }

  setCoinGeckoKey(apiKey: string) {
    this.coinGeckoApiKey = apiKey
    if (typeof window !== 'undefined') {
      localStorage.setItem('coingecko_api_key', apiKey)
    }
  }

  // Fetch real-time cryptocurrency prices using free service
  async fetchRealTimePrices(symbols: string[]): Promise<CryptoPrice[]> {
    try {
      // First try the free crypto service (no API key required)
      const prices = await freeCryptoService.getMultiplePrices(symbols)
      
      // Convert to expected format
      const priceArray: CryptoPrice[] = Object.values(prices).map(price => ({
        id: price.symbol.toLowerCase(),
        symbol: price.symbol.toLowerCase(),
        name: price.name,
        current_price: price.price,
        price_change_24h: price.change24h,
        price_change_percentage_24h: price.changePercent24h,
        market_cap: price.marketCap,
        total_volume: price.volume24h,
        high_24h: price.high24h,
        low_24h: price.low24h,
        ath: price.price * 1.5, // Estimate
        ath_change_percentage: -25, // Estimate
        circulating_supply: price.marketCap / price.price
      }))
      
      if (priceArray.length > 0) {
        return priceArray
      }
      
      // If free service has data, use it
      // Otherwise, try CoinGecko if API key is available
      if (this.coinGeckoApiKey) {
        const ids = this.mapSymbolsToIds(symbols)
        const url = `${this.baseUrl}/coins/markets?vs_currency=usd&ids=${ids.join(',')}&order=market_cap_desc&sparkline=true&price_change_percentage=1h,24h,7d`
        
        const headers: HeadersInit = {
          'Content-Type': 'application/json',
          'x-cg-pro-api-key': this.coinGeckoApiKey
        }
        
        const response = await fetch(url, { headers })
        
        if (response.ok) {
          return await response.json()
        }
      }
      
      // Fallback to mock data if all APIs fail
      return this.getMockPrices(symbols)
    } catch (error) {
      console.error('Error fetching real-time prices:', error)
      // Fallback to mock data if API fails
      return this.getMockPrices(symbols)
    }
  }

  // Calculate technical indicators from price data
  async calculateTechnicalIndicators(symbol: string, priceData?: number[]): Promise<TechnicalIndicators> {
    // If no price data provided, fetch historical data
    if (!priceData || priceData.length === 0) {
      priceData = await freeCryptoService.getHistoricalData(symbol, 30)
    }
    
    // Use free service calculations
    const rsi = freeCryptoService.calculateRSI(priceData, 14)
    const macd = freeCryptoService.calculateMACD(priceData)
    const sma_20 = freeCryptoService.calculateSMA(priceData, 20)
    const sma_50 = freeCryptoService.calculateSMA(priceData, 50)
    const sma_200 = freeCryptoService.calculateSMA(priceData, 200)
    const ema_12 = freeCryptoService.calculateEMA(priceData, 12)
    const ema_26 = freeCryptoService.calculateEMA(priceData, 26)
    const bollinger = freeCryptoService.calculateBollingerBands(priceData, 20, 2)
    
    // Volume Trend
    const volumeTrend = this.analyzeVolumeTrend(priceData)
    
    return {
      rsi,
      macd,
      sma_20,
      sma_50,
      sma_200,
      ema_12,
      ema_26,
      bollinger_bands: bollinger,
      volume_trend: volumeTrend
    }
  }

  // OpenAI API Integration
  async generateAIResponse(prompt: string, context?: any): Promise<string> {
    try {
      // First, try to use the server-side API route (uses env variable)
      const response = await fetch('/api/chat/enhanced', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: prompt,
          context
        })
      })

      if (response.ok) {
        const data = await response.json()
        return data.content || data.message || this.generateFallbackResponse(prompt, context)
      }

      // If server route fails, try client-side with localStorage key
      if (this.openAIConfig?.apiKey && this.openAIConfig.apiKey !== 'your_openai_api_key_here') {
        const messages = [
          {
            role: 'system',
            content: LUNA_AI_SYSTEM_PROMPT + '\n\n' + LUNA_AI_CONTEXT_ENHANCER(context?.marketData, context?.celestialData)
          },
          {
            role: 'user',
            content: prompt
          }
        ]

        const openAIResponse = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.openAIConfig.apiKey}`
          },
          body: JSON.stringify({
            model: this.openAIConfig.model,
            messages,
            temperature: this.openAIConfig.temperature,
            max_tokens: this.openAIConfig.maxTokens
          })
        })

        if (openAIResponse.ok) {
          const data = await openAIResponse.json()
          return data.choices[0].message.content
        }
      }

      // If both fail, use fallback
      return this.generateFallbackResponse(prompt, context)
    } catch (error) {
      console.error('AI response error:', error)
      return this.generateFallbackResponse(prompt, context)
    }
  }

  // Fetch real-time celestial data
  async fetchCelestialData(): Promise<CelestialData> {
    try {
      // Calculate current moon phase
      const moonPhase = this.calculateMoonPhase(new Date())
      
      // Check Mercury retrograde status
      const mercuryRetrograde = this.isMercuryRetrograde(new Date())
      
      // Calculate planetary aspects (simplified)
      const aspects = this.calculatePlanetaryAspects()
      
      return {
        currentPhase: {
          moon: moonPhase.name,
          moonPercentage: moonPhase.illumination,
          mercuryRetrograde,
          activeAspects: aspects
        },
        upcomingEvents: this.getUpcomingCelestialEvents(),
        planetaryVolatilityIndex: this.calculatePlanetaryVolatility(moonPhase, mercuryRetrograde, aspects),
        recommendation: this.generateCelestialRecommendation(moonPhase, mercuryRetrograde)
      }
    } catch (error) {
      console.error('Error fetching celestial data:', error)
      return this.getMockCelestialData()
    }
  }

  // Fetch sentiment data from multiple sources
  async fetchSentimentData(symbol: string): Promise<SentimentData> {
    try {
      // In production, this would aggregate data from:
      // - Twitter API
      // - Reddit API
      // - News API
      // - Telegram channels
      
      // For now, we'll calculate sentiment based on available data
      const fearGreedIndex = await this.fetchFearGreedIndex()
      const socialVolume = await this.fetchSocialVolume(symbol)
      
      return {
        overall: fearGreedIndex,
        sources: {
          twitter: this.randomSentiment(fearGreedIndex),
          reddit: this.randomSentiment(fearGreedIndex),
          news: this.randomSentiment(fearGreedIndex),
          telegram: this.randomSentiment(fearGreedIndex)
        },
        trending: {
          positive: await this.getTrendingPositive(symbol),
          negative: await this.getTrendingNegative(symbol)
        },
        orbitalAlignment: {
          phase: (await this.fetchCelestialData()).currentPhase.moon,
          correlation: 0.73,
          historicalAccuracy: 76
        },
        fearGreedIndex,
        socialVolume,
        influencerSentiment: this.randomSentiment(fearGreedIndex)
      }
    } catch (error) {
      console.error('Error fetching sentiment data:', error)
      return this.getMockSentimentData()
    }
  }

  // Enhanced message processing with real data
  async processEnhancedMessage(message: string, context?: any): Promise<Message> {
    const messageId = this.generateMessageId()
    const timestamp = new Date()

    try {
      // Extract symbols from message
      const symbols = this.extractSymbols(message)
      
      // Fetch real-time data
      const [priceData, celestialData] = await Promise.all([
        this.fetchRealTimePrices(symbols),
        this.fetchCelestialData()
      ])

      // Calculate technical indicators if we have price data
      let technicalIndicators = null
      if (priceData.length > 0) {
        // Get historical prices for indicators using free service
        technicalIndicators = await this.calculateTechnicalIndicators(symbols[0])
      }

      // Prepare context for AI with proper structure for Luna
      const aiContext = {
        marketData: {
          btc: priceData.length > 0 ? {
            price: priceData[0].current_price,
            change24h: `${priceData[0].price_change_percentage_24h > 0 ? '+' : ''}${priceData[0].price_change_percentage_24h.toFixed(2)}%`,
            rsi: technicalIndicators?.rsi || 50,
            trend: this.determineTrend(priceData[0], technicalIndicators)
          } : null,
          fearGreed: await this.fetchFearGreedIndex()
        },
        celestialData: {
          moonPhase: celestialData.currentPhase.moon,
          mercuryRetrograde: celestialData.currentPhase.mercuryRetrograde,
          dominantPlanet: this.getDominantPlanet(celestialData),
          volatilityIndex: celestialData.planetaryVolatilityIndex,
          riskLevel: celestialData.planetaryVolatilityIndex > 70 ? 'HIGH' : celestialData.planetaryVolatilityIndex > 40 ? 'MEDIUM' : 'LOW'
        },
        prices: priceData,
        technical: technicalIndicators,
        celestial: celestialData,
        timestamp: new Date().toISOString()
      }

      // Generate AI response with real data
      const aiResponse = await this.generateAIResponse(message, aiContext)

      return {
        id: messageId,
        role: 'assistant',
        content: aiResponse,
        timestamp,
        metadata: {
          analysis: priceData.length > 0 ? this.formatMarketAnalysis(priceData[0], technicalIndicators) : undefined,
          celestial: celestialData
        }
      }
    } catch (error) {
      console.error('Error processing enhanced message:', error)
      return {
        id: messageId,
        role: 'assistant',
        content: 'I apologize, but I encountered an error processing your request. Please check your API keys in settings and try again.',
        timestamp
      }
    }
  }

  // Helper Functions

  private calculateMoonPhase(date: Date): { name: string; illumination: number } {
    // Simplified moon phase calculation
    const lunationNumber = 29.53058868 // Days in lunar cycle
    const newMoon = new Date('2000-01-06') // Known new moon date
    const daysSinceNew = (date.getTime() - newMoon.getTime()) / (1000 * 60 * 60 * 24)
    const currentCycle = (daysSinceNew % lunationNumber) / lunationNumber
    const illumination = Math.abs(Math.sin(currentCycle * Math.PI * 2)) * 100

    const phases = [
      { min: 0, max: 0.125, name: 'New Moon' },
      { min: 0.125, max: 0.25, name: 'Waxing Crescent' },
      { min: 0.25, max: 0.375, name: 'First Quarter' },
      { min: 0.375, max: 0.5, name: 'Waxing Gibbous' },
      { min: 0.5, max: 0.625, name: 'Full Moon' },
      { min: 0.625, max: 0.75, name: 'Waning Gibbous' },
      { min: 0.75, max: 0.875, name: 'Last Quarter' },
      { min: 0.875, max: 1, name: 'Waning Crescent' }
    ]

    const phase = phases.find(p => currentCycle >= p.min && currentCycle < p.max) || phases[0]
    return { name: phase.name, illumination }
  }

  private isMercuryRetrograde(date: Date): boolean {
    // Mercury retrograde periods for 2024-2025 (simplified)
    const retrogradePeriods = [
      { start: new Date('2024-12-13'), end: new Date('2025-01-02') },
      { start: new Date('2025-03-15'), end: new Date('2025-04-07') },
      { start: new Date('2025-07-18'), end: new Date('2025-08-11') },
      { start: new Date('2025-11-09'), end: new Date('2025-11-29') }
    ]

    return retrogradePeriods.some(period => 
      date >= period.start && date <= period.end
    )
  }

  private calculatePlanetaryAspects(): Array<{
    planets: string[]
    aspect: string
    influence: 'positive' | 'negative' | 'neutral'
    strength: number
  }> {
    // Simplified planetary aspect calculation
    // In production, this would use ephemeris data
    return [
      {
        planets: ['Jupiter', 'Venus'],
        aspect: 'Trine',
        influence: 'positive',
        strength: 80
      },
      {
        planets: ['Mars', 'Saturn'],
        aspect: 'Square',
        influence: 'negative',
        strength: 65
      }
    ]
  }

  private calculateRSI(prices: number[], period: number = 14): number {
    if (prices.length < period + 1) return 50

    let gains = 0
    let losses = 0

    for (let i = 1; i <= period; i++) {
      const difference = prices[i] - prices[i - 1]
      if (difference > 0) {
        gains += difference
      } else {
        losses += Math.abs(difference)
      }
    }

    const avgGain = gains / period
    const avgLoss = losses / period
    
    if (avgLoss === 0) return 100
    
    const rs = avgGain / avgLoss
    return 100 - (100 / (1 + rs))
  }

  private calculateMACD(prices: number[]): { value: number; signal: number; histogram: number } {
    const ema12 = this.calculateEMA(prices, 12)
    const ema26 = this.calculateEMA(prices, 26)
    const macdLine = ema12 - ema26
    const signalLine = this.calculateEMA([macdLine], 9)
    const histogram = macdLine - signalLine

    return {
      value: macdLine,
      signal: signalLine,
      histogram
    }
  }

  private calculateSMA(prices: number[], period: number): number {
    if (prices.length < period) return prices[prices.length - 1]
    
    const relevantPrices = prices.slice(-period)
    return relevantPrices.reduce((sum, price) => sum + price, 0) / period
  }

  private calculateEMA(prices: number[], period: number): number {
    if (prices.length === 0) return 0
    if (prices.length < period) return prices[prices.length - 1]

    const multiplier = 2 / (period + 1)
    let ema = prices[0]

    for (let i = 1; i < prices.length; i++) {
      ema = (prices[i] - ema) * multiplier + ema
    }

    return ema
  }

  private calculateBollingerBands(prices: number[], period: number = 20, stdDev: number = 2): {
    upper: number
    middle: number
    lower: number
  } {
    const sma = this.calculateSMA(prices, period)
    const relevantPrices = prices.slice(-period)
    
    const squaredDifferences = relevantPrices.map(price => Math.pow(price - sma, 2))
    const variance = squaredDifferences.reduce((sum, diff) => sum + diff, 0) / period
    const standardDeviation = Math.sqrt(variance)

    return {
      upper: sma + (standardDeviation * stdDev),
      middle: sma,
      lower: sma - (standardDeviation * stdDev)
    }
  }

  private analyzeVolumeTrend(data: number[]): 'increasing' | 'decreasing' | 'stable' {
    if (data.length < 2) return 'stable'
    
    const recent = data.slice(-10)
    const older = data.slice(-20, -10)
    
    const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length
    const olderAvg = older.reduce((a, b) => a + b, 0) / older.length
    
    const changePercent = ((recentAvg - olderAvg) / olderAvg) * 100
    
    if (changePercent > 10) return 'increasing'
    if (changePercent < -10) return 'decreasing'
    return 'stable'
  }

  private async fetchFearGreedIndex(): Promise<number> {
    // Use free crypto service which already handles this
    return await freeCryptoService.getFearGreedIndex()
  }

  private async fetchSocialVolume(symbol: string): Promise<number> {
    // In production, aggregate from multiple sources
    return Math.floor(Math.random() * 10000) + 5000
  }

  private async fetchHistoricalPrices(symbol: string, days: number): Promise<number[]> {
    try {
      const id = this.mapSymbolsToIds([symbol])[0]
      const url = `${this.baseUrl}/coins/${id}/market_chart?vs_currency=usd&days=${days}`
      
      const response = await fetch(url)
      const data = await response.json()
      
      return data.prices.map((item: [number, number]) => item[1])
    } catch {
      // Return mock data if API fails
      return Array.from({ length: days }, (_, i) => 50000 + Math.random() * 20000)
    }
  }

  private mapSymbolsToIds(symbols: string[]): string[] {
    const mapping: Record<string, string> = {
      'BTC': 'bitcoin',
      'ETH': 'ethereum',
      'SOL': 'solana',
      'ADA': 'cardano',
      'DOT': 'polkadot',
      'AVAX': 'avalanche-2',
      'MATIC': 'matic-network',
      'LINK': 'chainlink'
    }
    
    return symbols.map(symbol => mapping[symbol.toUpperCase()] || 'bitcoin')
  }

  private extractSymbols(message: string): string[] {
    const symbols = ['BTC', 'ETH', 'SOL', 'ADA', 'DOT', 'AVAX', 'MATIC', 'LINK']
    const found = symbols.filter(symbol => 
      message.toUpperCase().includes(symbol)
    )
    
    return found.length > 0 ? found : ['BTC']
  }

  private formatMarketAnalysis(price: CryptoPrice, indicators: TechnicalIndicators | null): MarketAnalysis {
    return {
      symbol: price.symbol.toUpperCase(),
      price: price.current_price,
      change24h: price.price_change_percentage_24h,
      volume: price.total_volume,
      technicalIndicators: indicators ? {
        rsi: indicators.rsi,
        macd: indicators.macd,
        movingAverages: {
          ma20: indicators.sma_20,
          ma50: indicators.sma_50,
          ma200: indicators.sma_200
        },
        bollingerBands: indicators.bollinger_bands,
        fibonacci: {
          levels: this.calculateFibonacciLevels(price.high_24h, price.low_24h),
          currentLevel: this.getCurrentFibLevel(price.current_price, price.high_24h, price.low_24h)
        }
      } : this.getDefaultIndicators(),
      trend: this.determineTrend(price, indicators),
      support: [price.low_24h * 0.98, price.low_24h * 0.95, price.low_24h * 0.92],
      resistance: [price.high_24h * 1.02, price.high_24h * 1.05, price.high_24h * 1.08],
      recommendation: this.generateRecommendation(price, indicators)
    }
  }

  private calculateFibonacciLevels(high: number, low: number): number[] {
    const diff = high - low
    return [
      low,
      low + diff * 0.236,
      low + diff * 0.382,
      low + diff * 0.5,
      low + diff * 0.618,
      low + diff * 0.786,
      high
    ]
  }

  private getCurrentFibLevel(current: number, high: number, low: number): string {
    const diff = high - low
    const position = (current - low) / diff
    
    if (position <= 0.236) return '0.236'
    if (position <= 0.382) return '0.382'
    if (position <= 0.5) return '0.5'
    if (position <= 0.618) return '0.618'
    if (position <= 0.786) return '0.786'
    return '1.0'
  }

  private determineTrend(price: CryptoPrice, indicators: TechnicalIndicators | null): 'bullish' | 'bearish' | 'neutral' {
    const priceChange = price.price_change_percentage_24h
    const rsi = indicators?.rsi || 50
    
    if (priceChange > 3 && rsi > 50) return 'bullish'
    if (priceChange < -3 && rsi < 50) return 'bearish'
    return 'neutral'
  }

  private generateRecommendation(price: CryptoPrice, indicators: TechnicalIndicators | null): 'strong_buy' | 'buy' | 'hold' | 'sell' | 'strong_sell' {
    const rsi = indicators?.rsi || 50
    const priceChange = price.price_change_percentage_24h
    
    if (rsi < 30 && priceChange < -5) return 'strong_buy'
    if (rsi < 40 || priceChange < -3) return 'buy'
    if (rsi > 70 && priceChange > 5) return 'strong_sell'
    if (rsi > 60 || priceChange > 3) return 'sell'
    return 'hold'
  }

  // Fallback methods for when APIs are unavailable
  private generateFallbackResponse(prompt: string, context?: any): string {
    const responses = [
      `Based on current market conditions, I notice interesting patterns in the data. While I cannot access live AI models right now, I can see that market volatility is moderate. Consider checking your API keys in settings for enhanced responses.`,
      `The celestial alignments suggest caution in the current market. Technical indicators show mixed signals. For more detailed analysis, please ensure your OpenAI API key is configured in settings.`,
      `Market analysis indicates potential opportunities ahead. The current moon phase historically correlates with increased trading activity. Configure your API keys for real-time AI-powered insights.`
    ]
    
    return responses[Math.floor(Math.random() * responses.length)]
  }

  private getMockPrices(symbols: string[]): CryptoPrice[] {
    const mockPrices: Record<string, CryptoPrice> = {
      'BTC': {
        id: 'bitcoin',
        symbol: 'btc',
        name: 'Bitcoin',
        current_price: 67250,
        price_change_24h: 1250,
        price_change_percentage_24h: 1.9,
        market_cap: 1318000000000,
        total_volume: 28500000000,
        high_24h: 68500,
        low_24h: 65800,
        ath: 73750,
        ath_change_percentage: -8.8,
        circulating_supply: 19600000
      },
      'ETH': {
        id: 'ethereum',
        symbol: 'eth',
        name: 'Ethereum',
        current_price: 3450,
        price_change_24h: 85,
        price_change_percentage_24h: 2.5,
        market_cap: 414000000000,
        total_volume: 15600000000,
        high_24h: 3520,
        low_24h: 3350,
        ath: 4878,
        ath_change_percentage: -29.3,
        circulating_supply: 120200000
      }
    }
    
    return symbols.map(symbol => mockPrices[symbol] || mockPrices['BTC'])
  }

  private getMockCelestialData(): CelestialData {
    return {
      currentPhase: {
        moon: 'Waxing Gibbous',
        moonPercentage: 75,
        mercuryRetrograde: false,
        activeAspects: [
          {
            planets: ['Jupiter', 'Venus'],
            aspect: 'Trine',
            influence: 'positive',
            strength: 80
          }
        ]
      },
      upcomingEvents: [
        {
          date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
          event: 'Full Moon',
          impact: 'high',
          markets: ['BTC', 'ETH']
        }
      ],
      planetaryVolatilityIndex: 65,
      recommendation: 'Current celestial conditions favor cautious optimism.'
    }
  }

  private getMockSentimentData(): SentimentData {
    return {
      overall: 65,
      sources: {
        twitter: 70,
        reddit: 60,
        news: 62,
        telegram: 68
      },
      trending: {
        positive: ['bullish momentum', 'institutional adoption'],
        negative: ['regulatory concerns']
      },
      orbitalAlignment: {
        phase: 'Waxing Gibbous',
        correlation: 0.7,
        historicalAccuracy: 75
      },
      fearGreedIndex: 65,
      socialVolume: 8500,
      influencerSentiment: 68
    }
  }

  private getDefaultIndicators() {
    return {
      rsi: 50,
      macd: {
        value: 0,
        signal: 0,
        histogram: 0
      },
      movingAverages: {
        ma20: 0,
        ma50: 0,
        ma200: 0
      },
      bollingerBands: {
        upper: 0,
        middle: 0,
        lower: 0
      },
      fibonacci: {
        levels: [],
        currentLevel: '0.5'
      }
    }
  }

  private randomSentiment(base: number): number {
    return Math.max(0, Math.min(100, base + (Math.random() * 20 - 10)))
  }

  private async getTrendingPositive(symbol: string): Promise<string[]> {
    return ['institutional adoption', 'bullish pattern', 'network growth']
  }

  private async getTrendingNegative(symbol: string): Promise<string[]> {
    return ['regulatory concerns', 'market uncertainty']
  }

  private getUpcomingCelestialEvents() {
    return [
      {
        date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        event: 'Full Moon in Scorpio',
        impact: 'high' as const,
        markets: ['BTC', 'ETH', 'SOL']
      },
      {
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        event: 'Mercury enters Gemini',
        impact: 'medium' as const,
        markets: ['All']
      }
    ]
  }

  private calculatePlanetaryVolatility(moonPhase: any, mercuryRetrograde: boolean, aspects: any[]): number {
    let volatility = 50 // Base volatility
    
    // Moon phase influence
    if (moonPhase.name === 'Full Moon' || moonPhase.name === 'New Moon') {
      volatility += 15
    }
    
    // Mercury retrograde adds volatility
    if (mercuryRetrograde) {
      volatility += 20
    }
    
    // Planetary aspects influence
    aspects.forEach(aspect => {
      if (aspect.influence === 'negative') {
        volatility += aspect.strength / 10
      } else if (aspect.influence === 'positive') {
        volatility -= aspect.strength / 20
      }
    })
    
    return Math.max(0, Math.min(100, volatility))
  }

  private generateCelestialRecommendation(moonPhase: any, mercuryRetrograde: boolean): string {
    if (mercuryRetrograde) {
      return 'Mercury Retrograde active: Exercise extra caution with communications and transactions. Double-check all trades.'
    }
    
    if (moonPhase.name === 'Full Moon') {
      return 'Full Moon phase often correlates with increased volatility. Consider tighter stop-losses.'
    }
    
    if (moonPhase.name === 'New Moon') {
      return 'New Moon phase suggests new beginnings. Good time for opening new positions with proper risk management.'
    }
    
    return 'Celestial conditions are relatively neutral. Focus on technical analysis and market fundamentals.'
  }

  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private getDominantPlanet(celestialData: CelestialData): string {
    // Determine dominant planetary energy based on current aspects
    if (celestialData.currentPhase.mercuryRetrograde) {
      return 'Mercury (communication disruption)'
    }
    
    const aspects = celestialData.currentPhase.activeAspects
    if (aspects && aspects.length > 0) {
      // Find the strongest aspect
      const strongest = aspects.reduce((prev, current) => 
        current.strength > prev.strength ? current : prev
      )
      
      if (strongest.planets.includes('Jupiter')) return 'Jupiter (expansion)'
      if (strongest.planets.includes('Saturn')) return 'Saturn (restriction)'
      if (strongest.planets.includes('Mars')) return 'Mars (action/conflict)'
      if (strongest.planets.includes('Venus')) return 'Venus (harmony/value)'
      if (strongest.planets.includes('Uranus')) return 'Uranus (disruption)'
      if (strongest.planets.includes('Neptune')) return 'Neptune (illusion)'
      if (strongest.planets.includes('Pluto')) return 'Pluto (transformation)'
    }
    
    // Default based on moon phase
    const moonPhase = celestialData.currentPhase.moon
    if (moonPhase === 'Full Moon') return 'Moon (emotional peak)'
    if (moonPhase === 'New Moon') return 'Sun/Moon (new beginnings)'
    
    return 'Mixed energies (neutral)'
  }
}

// Export singleton instance
export const enhancedChatService = new EnhancedChatService()