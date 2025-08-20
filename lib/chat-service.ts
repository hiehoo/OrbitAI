// Chat Service for OrbitAI - Luna AI Assistant
// Combines technical analysis, celestial correlations, sentiment analysis, and risk assessment

export interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
  metadata?: {
    analysis?: MarketAnalysis
    sentiment?: SentimentData
    risk?: RiskAssessment
    celestial?: CelestialData
  }
}

export interface MarketAnalysis {
  symbol: string
  price: number
  change24h: number
  volume: number
  technicalIndicators: {
    rsi: number
    macd: {
      value: number
      signal: number
      histogram: number
    }
    movingAverages: {
      ma20: number
      ma50: number
      ma200: number
    }
    bollingerBands: {
      upper: number
      middle: number
      lower: number
    }
    fibonacci: {
      levels: number[]
      currentLevel: string
    }
  }
  trend: 'bullish' | 'bearish' | 'neutral'
  support: number[]
  resistance: number[]
  recommendation: 'strong_buy' | 'buy' | 'hold' | 'sell' | 'strong_sell'
}

export interface CelestialData {
  currentPhase: {
    moon: string
    moonPercentage: number
    mercuryRetrograde: boolean
    activeAspects: Array<{
      planets: string[]
      aspect: string
      influence: 'positive' | 'negative' | 'neutral'
      strength: number
    }>
  }
  upcomingEvents: Array<{
    date: Date
    event: string
    impact: 'high' | 'medium' | 'low'
    markets: string[]
  }>
  planetaryVolatilityIndex: number
  recommendation: string
}

export interface SentimentData {
  overall: number // -100 to 100
  sources: {
    twitter: number
    reddit: number
    news: number
    telegram: number
  }
  trending: {
    positive: string[]
    negative: string[]
  }
  orbitalAlignment: {
    phase: string
    correlation: number
    historicalAccuracy: number
  }
  fearGreedIndex: number
  socialVolume: number
  influencerSentiment: number
}

export interface RiskAssessment {
  portfolioRisk: 'low' | 'medium' | 'high' | 'extreme'
  optimalPositionSize: number
  maxLeverage: number
  stopLoss: number
  takeProfit: number[]
  planetaryRiskScore: number
  volatilityForecast: {
    next24h: number
    next7d: number
    nextLunarCycle: number
  }
  riskFactors: Array<{
    factor: string
    impact: number
    mitigation: string
  }>
  hedgeRecommendations: string[]
}

export class ChatService {
  private apiKey: string | null = null

  constructor() {
    // Initialize with API key if available
    if (typeof window !== 'undefined') {
      this.apiKey = localStorage.getItem('orbitai_api_key')
    }
  }

  // Main chat processing function
  async processMessage(message: string, context?: any): Promise<Message> {
    const messageId = this.generateMessageId()
    const timestamp = new Date()

    try {
      // Parse user intent
      const intent = this.parseIntent(message)
      
      // Route to appropriate handler
      let response: Message
      
      switch (intent.type) {
        case 'price_analysis':
          response = await this.handlePriceAnalysis(intent.params, messageId, timestamp)
          break
        case 'sentiment_check':
          response = await this.handleSentimentAnalysis(intent.params, messageId, timestamp)
          break
        case 'risk_assessment':
          response = await this.handleRiskAssessment(intent.params, messageId, timestamp)
          break
        case 'celestial_correlation':
          response = await this.handleCelestialAnalysis(intent.params, messageId, timestamp)
          break
        case 'general':
        default:
          response = await this.handleGeneralQuery(message, messageId, timestamp)
          break
      }
      
      return response
    } catch (error) {
      return {
        id: messageId,
        role: 'assistant',
        content: 'I apologize, but I encountered an error processing your request. Please try again.',
        timestamp
      }
    }
  }

  // Parse user intent from message
  private parseIntent(message: string): { type: string; params: any } {
    const lowerMessage = message.toLowerCase()
    
    // Price analysis keywords
    if (lowerMessage.includes('price') || lowerMessage.includes('analysis') || 
        lowerMessage.includes('technical') || lowerMessage.includes('chart')) {
      return {
        type: 'price_analysis',
        params: { symbol: this.extractSymbol(message) }
      }
    }
    
    // Sentiment keywords
    if (lowerMessage.includes('sentiment') || lowerMessage.includes('social') || 
        lowerMessage.includes('twitter') || lowerMessage.includes('fear')) {
      return {
        type: 'sentiment_check',
        params: { symbol: this.extractSymbol(message) }
      }
    }
    
    // Risk keywords
    if (lowerMessage.includes('risk') || lowerMessage.includes('position size') || 
        lowerMessage.includes('leverage') || lowerMessage.includes('stop loss')) {
      return {
        type: 'risk_assessment',
        params: { 
          symbol: this.extractSymbol(message),
          portfolio: this.extractPortfolioInfo(message)
        }
      }
    }
    
    // Celestial keywords
    if (lowerMessage.includes('moon') || lowerMessage.includes('mercury') || 
        lowerMessage.includes('planet') || lowerMessage.includes('astro') ||
        lowerMessage.includes('celestial') || lowerMessage.includes('orbital')) {
      return {
        type: 'celestial_correlation',
        params: { symbol: this.extractSymbol(message) }
      }
    }
    
    return { type: 'general', params: {} }
  }

  // Handle price analysis requests
  private async handlePriceAnalysis(params: any, messageId: string, timestamp: Date): Promise<Message> {
    const symbol = params.symbol || 'BTC'
    
    // Simulate fetching real-time data (in production, this would call real APIs)
    const analysis = await this.fetchMarketAnalysis(symbol)
    const celestial = await this.fetchCelestialData()
    
    const content = this.formatPriceAnalysisResponse(analysis, celestial)
    
    return {
      id: messageId,
      role: 'assistant',
      content,
      timestamp,
      metadata: {
        analysis,
        celestial
      }
    }
  }

  // Handle sentiment analysis requests
  private async handleSentimentAnalysis(params: any, messageId: string, timestamp: Date): Promise<Message> {
    const symbol = params.symbol || 'BTC'
    
    const sentiment = await this.fetchSentimentData(symbol)
    const celestial = await this.fetchCelestialData()
    
    const content = this.formatSentimentResponse(sentiment, celestial)
    
    return {
      id: messageId,
      role: 'assistant',
      content,
      timestamp,
      metadata: {
        sentiment,
        celestial
      }
    }
  }

  // Handle risk assessment requests
  private async handleRiskAssessment(params: any, messageId: string, timestamp: Date): Promise<Message> {
    const symbol = params.symbol || 'BTC'
    const portfolio = params.portfolio || {}
    
    const risk = await this.calculateRiskAssessment(symbol, portfolio)
    const celestial = await this.fetchCelestialData()
    
    const content = this.formatRiskResponse(risk, celestial)
    
    return {
      id: messageId,
      role: 'assistant',
      content,
      timestamp,
      metadata: {
        risk,
        celestial
      }
    }
  }

  // Handle celestial analysis requests
  private async handleCelestialAnalysis(params: any, messageId: string, timestamp: Date): Promise<Message> {
    const symbol = params.symbol || 'BTC'
    
    const celestial = await this.fetchCelestialData()
    const analysis = await this.fetchMarketAnalysis(symbol)
    
    const correlation = this.calculateCelestialCorrelation(celestial, analysis)
    const content = this.formatCelestialResponse(celestial, correlation)
    
    return {
      id: messageId,
      role: 'assistant',
      content,
      timestamp,
      metadata: {
        celestial,
        analysis
      }
    }
  }

  // Handle general queries
  private async handleGeneralQuery(message: string, messageId: string, timestamp: Date): Promise<Message> {
    // In production, this would use a language model API
    const content = `I understand you're asking about "${message}". Let me analyze the current market conditions with both technical and celestial indicators to provide you with comprehensive insights.

Based on current orbital patterns and market data, I recommend checking the specific analysis tools for detailed information. Would you like me to perform a price analysis, sentiment check, risk assessment, or celestial correlation?`
    
    return {
      id: messageId,
      role: 'assistant',
      content,
      timestamp
    }
  }

  // Fetch market analysis data
  private async fetchMarketAnalysis(symbol: string): Promise<MarketAnalysis> {
    // Simulated data - in production, fetch from real APIs
    return {
      symbol,
      price: symbol === 'BTC' ? 67250 : symbol === 'ETH' ? 3450 : 100,
      change24h: 2.5,
      volume: 28500000000,
      technicalIndicators: {
        rsi: 58,
        macd: {
          value: 1250,
          signal: 1180,
          histogram: 70
        },
        movingAverages: {
          ma20: 66800,
          ma50: 65200,
          ma200: 58900
        },
        bollingerBands: {
          upper: 69500,
          middle: 67000,
          lower: 64500
        },
        fibonacci: {
          levels: [61800, 65400, 67250, 69100, 71200],
          currentLevel: '0.618'
        }
      },
      trend: 'bullish',
      support: [65000, 63500, 61000],
      resistance: [68000, 70000, 72500],
      recommendation: 'buy'
    }
  }

  // Fetch celestial data
  private async fetchCelestialData(): Promise<CelestialData> {
    // Simulated celestial data
    const moonPhases = ['New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous', 
                        'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent']
    const currentPhaseIndex = Math.floor(Math.random() * moonPhases.length)
    
    return {
      currentPhase: {
        moon: moonPhases[currentPhaseIndex],
        moonPercentage: (currentPhaseIndex / moonPhases.length) * 100,
        mercuryRetrograde: false,
        activeAspects: [
          {
            planets: ['Jupiter', 'Uranus'],
            aspect: 'Opposition',
            influence: 'negative',
            strength: 75
          },
          {
            planets: ['Venus', 'Mars'],
            aspect: 'Trine',
            influence: 'positive',
            strength: 60
          }
        ]
      },
      upcomingEvents: [
        {
          date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
          event: 'Full Moon in Scorpio',
          impact: 'high',
          markets: ['BTC', 'ETH', 'SOL']
        },
        {
          date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          event: 'Mercury enters Gemini',
          impact: 'medium',
          markets: ['All']
        }
      ],
      planetaryVolatilityIndex: 68,
      recommendation: 'Exercise caution during the upcoming Full Moon. Historical data shows increased volatility.'
    }
  }

  // Fetch sentiment data
  private async fetchSentimentData(symbol: string): Promise<SentimentData> {
    // Simulated sentiment data
    return {
      overall: 65,
      sources: {
        twitter: 72,
        reddit: 58,
        news: 61,
        telegram: 69
      },
      trending: {
        positive: ['institutional adoption', 'ETF approval', 'bullish pattern'],
        negative: ['regulatory concerns', 'mining difficulty']
      },
      orbitalAlignment: {
        phase: 'Waxing Gibbous',
        correlation: 0.73,
        historicalAccuracy: 76
      },
      fearGreedIndex: 68,
      socialVolume: 8500,
      influencerSentiment: 71
    }
  }

  // Calculate risk assessment
  private async calculateRiskAssessment(symbol: string, portfolio: any): Promise<RiskAssessment> {
    // Simulated risk calculation
    const celestial = await this.fetchCelestialData()
    const planetaryRisk = celestial.planetaryVolatilityIndex / 100
    
    return {
      portfolioRisk: planetaryRisk > 0.7 ? 'high' : planetaryRisk > 0.4 ? 'medium' : 'low',
      optimalPositionSize: 2.5,
      maxLeverage: planetaryRisk > 0.7 ? 2 : planetaryRisk > 0.4 ? 5 : 10,
      stopLoss: -5,
      takeProfit: [10, 15, 25],
      planetaryRiskScore: celestial.planetaryVolatilityIndex,
      volatilityForecast: {
        next24h: 3.2,
        next7d: 5.8,
        nextLunarCycle: 12.4
      },
      riskFactors: [
        {
          factor: 'Mercury Retrograde approaching',
          impact: 35,
          mitigation: 'Reduce position sizes by 30%'
        },
        {
          factor: 'Full Moon volatility',
          impact: 25,
          mitigation: 'Set tighter stop losses'
        }
      ],
      hedgeRecommendations: [
        'Consider stablecoin allocation of 20%',
        'Use options for downside protection',
        'Diversify across uncorrelated assets'
      ]
    }
  }

  // Calculate celestial correlation
  private calculateCelestialCorrelation(celestial: CelestialData, analysis: MarketAnalysis): number {
    // Simple correlation calculation
    const moonInfluence = celestial.currentPhase.moonPercentage / 100
    const aspectInfluence = celestial.currentPhase.activeAspects.reduce((acc, aspect) => {
      return acc + (aspect.influence === 'positive' ? aspect.strength : -aspect.strength)
    }, 0) / 100
    
    const technicalStrength = analysis.technicalIndicators.rsi > 50 ? 1 : -1
    
    return (moonInfluence + aspectInfluence + technicalStrength) / 3
  }

  // Format responses
  private formatPriceAnalysisResponse(analysis: MarketAnalysis, celestial: CelestialData): string {
    return `📊 **${analysis.symbol} Market Analysis**

**Current Price:** $${analysis.price.toLocaleString()}
**24h Change:** ${analysis.change24h > 0 ? '+' : ''}${analysis.change24h}%
**Trend:** ${analysis.trend.toUpperCase()}

**Technical Indicators:**
• RSI: ${analysis.technicalIndicators.rsi} ${analysis.technicalIndicators.rsi > 70 ? '(Overbought)' : analysis.technicalIndicators.rsi < 30 ? '(Oversold)' : '(Neutral)'}
• MACD: ${analysis.technicalIndicators.macd.histogram > 0 ? 'Bullish' : 'Bearish'} crossover
• MA20: $${analysis.technicalIndicators.movingAverages.ma20.toLocaleString()}
• Current Fibonacci Level: ${analysis.technicalIndicators.fibonacci.currentLevel}

**Celestial Influence:**
• Moon Phase: ${celestial.currentPhase.moon} (${celestial.currentPhase.moonPercentage.toFixed(0)}%)
• Planetary Volatility Index: ${celestial.planetaryVolatilityIndex}/100
• Mercury Retrograde: ${celestial.currentPhase.mercuryRetrograde ? 'ACTIVE ⚠️' : 'Inactive ✓'}

**Key Levels:**
• Support: $${analysis.support[0].toLocaleString()}
• Resistance: $${analysis.resistance[0].toLocaleString()}

**Recommendation:** ${analysis.recommendation.toUpperCase().replace('_', ' ')}

${celestial.recommendation}`
  }

  private formatSentimentResponse(sentiment: SentimentData, celestial: CelestialData): string {
    const sentimentEmoji = sentiment.overall > 60 ? '🟢' : sentiment.overall > 40 ? '🟡' : '🔴'
    
    return `${sentimentEmoji} **Market Sentiment Analysis**

**Overall Sentiment:** ${sentiment.overall}/100 ${sentiment.overall > 60 ? '(Bullish)' : sentiment.overall > 40 ? '(Neutral)' : '(Bearish)'}
**Fear & Greed Index:** ${sentiment.fearGreedIndex}/100

**Social Media Sentiment:**
• Twitter: ${sentiment.sources.twitter}/100
• Reddit: ${sentiment.sources.reddit}/100
• News: ${sentiment.sources.news}/100
• Telegram: ${sentiment.sources.telegram}/100

**Trending Topics:**
✅ Positive: ${sentiment.trending.positive.join(', ')}
⚠️ Negative: ${sentiment.trending.negative.join(', ')}

**Orbital Alignment:**
• Current Phase: ${sentiment.orbitalAlignment.phase}
• Correlation Strength: ${(sentiment.orbitalAlignment.correlation * 100).toFixed(0)}%
• Historical Accuracy: ${sentiment.orbitalAlignment.historicalAccuracy}%

**Social Volume:** ${sentiment.socialVolume.toLocaleString()} mentions/hour
**Influencer Sentiment:** ${sentiment.influencerSentiment}/100

💫 The current ${celestial.currentPhase.moon} phase historically correlates with ${sentiment.orbitalAlignment.correlation > 0.5 ? 'increased' : 'decreased'} social activity and ${sentiment.overall > 50 ? 'positive' : 'negative'} sentiment.`
  }

  private formatRiskResponse(risk: RiskAssessment, celestial: CelestialData): string {
    const riskEmoji = risk.portfolioRisk === 'low' ? '🟢' : risk.portfolioRisk === 'medium' ? '🟡' : risk.portfolioRisk === 'high' ? '🟠' : '🔴'
    
    return `${riskEmoji} **Risk Assessment Report**

**Portfolio Risk Level:** ${risk.portfolioRisk.toUpperCase()}
**Planetary Risk Score:** ${risk.planetaryRiskScore}/100

**Recommended Parameters:**
• Optimal Position Size: ${risk.optimalPositionSize}% of portfolio
• Maximum Leverage: ${risk.maxLeverage}x
• Stop Loss: ${risk.stopLoss}%
• Take Profit Targets: ${risk.takeProfit.map(tp => `+${tp}%`).join(', ')}

**Volatility Forecast:**
• Next 24h: ±${risk.volatilityForecast.next24h}%
• Next 7 days: ±${risk.volatilityForecast.next7d}%
• Next Lunar Cycle: ±${risk.volatilityForecast.nextLunarCycle}%

**Risk Factors:**
${risk.riskFactors.map(rf => `• ${rf.factor} (Impact: ${rf.impact}%)\n  Mitigation: ${rf.mitigation}`).join('\n')}

**Hedge Recommendations:**
${risk.hedgeRecommendations.map(rec => `• ${rec}`).join('\n')}

⚠️ Current celestial conditions (${celestial.currentPhase.moon}, Mercury ${celestial.currentPhase.mercuryRetrograde ? 'Retrograde' : 'Direct'}) suggest ${risk.portfolioRisk} volatility. Adjust positions accordingly.`
  }

  private formatCelestialResponse(celestial: CelestialData, correlation: number): string {
    const correlationStrength = Math.abs(correlation) > 0.7 ? 'Strong' : Math.abs(correlation) > 0.4 ? 'Moderate' : 'Weak'
    const correlationDirection = correlation > 0 ? 'Positive' : 'Negative'
    
    return `🌙 **Celestial Market Analysis**

**Current Lunar Phase:** ${celestial.currentPhase.moon} (${celestial.currentPhase.moonPercentage.toFixed(0)}% illuminated)
**Mercury Status:** ${celestial.currentPhase.mercuryRetrograde ? '⚠️ RETROGRADE' : '✓ Direct Motion'}
**Planetary Volatility Index:** ${celestial.planetaryVolatilityIndex}/100

**Active Planetary Aspects:**
${celestial.currentPhase.activeAspects.map(aspect => 
  `• ${aspect.planets.join(' ')} ${aspect.aspect} (${aspect.influence} influence, strength: ${aspect.strength}%)`
).join('\n')}

**Market Correlation:** ${correlationStrength} ${correlationDirection} (${(Math.abs(correlation) * 100).toFixed(0)}%)

**Upcoming Celestial Events:**
${celestial.upcomingEvents.map(event => 
  `• ${event.event} - ${event.date.toLocaleDateString()}\n  Impact: ${event.impact.toUpperCase()} | Markets: ${event.markets.join(', ')}`
).join('\n')}

**Trading Guidance:**
${celestial.recommendation}

💫 Historical data shows that ${celestial.currentPhase.moon} phases combined with current planetary aspects have resulted in ${correlation > 0 ? 'bullish' : 'bearish'} market movements ${Math.abs(correlation * 100).toFixed(0)}% of the time.

Remember: Celestial indicators work best when combined with traditional technical analysis and proper risk management.`
  }

  // Helper functions
  private extractSymbol(message: string): string {
    const symbols = ['BTC', 'ETH', 'SOL', 'ADA', 'DOT', 'AVAX', 'MATIC', 'LINK']
    const upperMessage = message.toUpperCase()
    
    for (const symbol of symbols) {
      if (upperMessage.includes(symbol)) {
        return symbol
      }
    }
    
    return 'BTC' // Default to Bitcoin
  }

  private extractPortfolioInfo(message: string): any {
    // Extract portfolio size, risk tolerance, etc. from message
    // This is a simplified version
    return {
      size: 10000,
      riskTolerance: 'medium'
    }
  }

  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }
}

// Export singleton instance
export const chatService = new ChatService()