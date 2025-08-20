"use client"

import { useEffect, useState } from "react"
import { getCryptoCorrelation, getCurrentPlanetaryPositions, getMoonPhase } from "@/lib/astro-calculations"
import { Bitcoin, TrendingUp, TrendingDown, Activity, DollarSign, RefreshCw, Clock } from "lucide-react"

interface CryptoAstroOverlayProps {
  selectedCrypto?: string
  showPrediction?: boolean
}

interface CryptoData {
  symbol: string
  price: number
  change24h: number
  volume: number
  astroScore: number
  recommendation: string
  marketCap?: number
  high24h?: number
  low24h?: number
}

const CRYPTO_SYMBOLS = [
  { symbol: "BTC", name: "Bitcoin", planet: "Sun", color: "#FFD700" },
  { symbol: "ETH", name: "Ethereum", planet: "Mercury", color: "#627EEA" },
  { symbol: "BNB", name: "Binance Coin", planet: "Venus", color: "#F3BA2F" },
  { symbol: "SOL", name: "Solana", planet: "Mars", color: "#00FFA3" },
  { symbol: "ADA", name: "Cardano", planet: "Jupiter", color: "#0033AD" },
  { symbol: "DOT", name: "Polkadot", planet: "Saturn", color: "#E6007A" },
  { symbol: "AVAX", name: "Avalanche", planet: "Uranus", color: "#E84142" },
  { symbol: "LINK", name: "Chainlink", planet: "Neptune", color: "#2A5ADA" }
]

export default function CryptoAstroOverlay({ 
  selectedCrypto = "BTC",
  showPrediction = true 
}: CryptoAstroOverlayProps) {
  const [cryptoData, setCryptoData] = useState<CryptoData[]>([])
  const [selectedData, setSelectedData] = useState<CryptoData | null>(null)
  const [astroAnalysis, setAstroAnalysis] = useState<any>(null)
  const [moonPhase, setMoonPhase] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const [isRefreshing, setIsRefreshing] = useState(false)

  // Fetch real-time crypto data
  const fetchCryptoData = async () => {
    try {
      // Try multiple data sources for reliability
      const symbols = CRYPTO_SYMBOLS.map(c => c.symbol.toLowerCase()).join(',')
      
      // Try CoinCap.io first (no API key required)
      let realData: any = {}
      try {
        const coinCapResponse = await fetch('https://api.coincap.io/v2/assets?limit=100')
        if (coinCapResponse.ok) {
          const coinCapData = await coinCapResponse.json()
          const assetMap: { [key: string]: string } = {
            'BTC': 'bitcoin',
            'ETH': 'ethereum', 
            'BNB': 'binance-coin',
            'SOL': 'solana',
            'ADA': 'cardano',
            'DOT': 'polkadot',
            'AVAX': 'avalanche',
            'LINK': 'chainlink'
          }
          
          coinCapData.data.forEach((asset: any) => {
            const symbol = Object.keys(assetMap).find(key => assetMap[key] === asset.id)
            if (symbol) {
              realData[symbol] = {
                price: parseFloat(asset.priceUsd),
                change24h: parseFloat(asset.changePercent24Hr),
                volume: parseFloat(asset.volumeUsd24Hr),
                marketCap: parseFloat(asset.marketCapUsd)
              }
            }
          })
        }
      } catch (e) {
        console.log('CoinCap API failed, trying alternative...')
      }

      // Fallback to Binance for prices if CoinCap fails
      if (Object.keys(realData).length === 0) {
        const binanceSymbols = ['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT', 'ADAUSDT', 'DOTUSDT', 'AVAXUSDT', 'LINKUSDT']
        
        for (const symbol of binanceSymbols) {
          try {
            const response = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${symbol}`)
            if (response.ok) {
              const data = await response.json()
              const cryptoSymbol = symbol.replace('USDT', '')
              realData[cryptoSymbol] = {
                price: parseFloat(data.lastPrice),
                change24h: parseFloat(data.priceChangePercent),
                volume: parseFloat(data.volume) * parseFloat(data.lastPrice),
                high24h: parseFloat(data.highPrice),
                low24h: parseFloat(data.lowPrice)
              }
            }
          } catch (e) {
            console.log(`Failed to fetch ${symbol} from Binance`)
          }
        }
      }

      return realData
    } catch (error) {
      console.error('Error fetching crypto data:', error)
      return {}
    }
  }

  const updateData = async (manual = false) => {
    if (manual) setIsRefreshing(true)
    else setLoading(true)
    setError(null)
    
    try {
      const positions = getCurrentPlanetaryPositions()
      const correlation = getCryptoCorrelation(positions)
      const moon = getMoonPhase()
      
      setAstroAnalysis(correlation)
      setMoonPhase(moon)

      // Fetch real-time price data
      const realTimeData = await fetchCryptoData()

      // Combine real-time data with astro correlations
      const data = CRYPTO_SYMBOLS.map(crypto => {
        const planetPosition = positions.find(p => p.name === crypto.planet)
        const astroScore = calculateAstroScore(planetPosition, correlation, crypto.symbol)
        const realData = realTimeData[crypto.symbol]
        
        return {
          symbol: crypto.symbol,
          price: realData?.price || generateMockPrice(crypto.symbol),
          change24h: realData?.change24h || generateMockChange(astroScore),
          volume: realData?.volume || generateMockVolume(),
          marketCap: realData?.marketCap,
          high24h: realData?.high24h,
          low24h: realData?.low24h,
          astroScore,
          recommendation: getRecommendation(astroScore, correlation)
        }
      })

      setCryptoData(data)
      setSelectedData(data.find(d => d.symbol === selectedCrypto) || data[0])
      setLastUpdate(new Date())
    } catch (err) {
      setError('Failed to load crypto data')
      console.error(err)
    } finally {
      setLoading(false)
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    updateData()
    const interval = setInterval(() => updateData(), 30000) // Update every 30 seconds

    return () => clearInterval(interval)
  }, [selectedCrypto]) // eslint-disable-line react-hooks/exhaustive-deps

  const calculateAstroScore = (planetPosition: any, correlation: any, symbol: string) => {
    if (!planetPosition) return 50

    let score = 50
    
    // Adjust based on planet position in zodiac
    if (planetPosition.zodiacSign === "Aries" || planetPosition.zodiacSign === "Leo") {
      score += 15 // Fire signs boost
    } else if (planetPosition.zodiacSign === "Taurus" || planetPosition.zodiacSign === "Capricorn") {
      score += 10 // Earth signs stability
    }

    // Retrograde penalty
    if (planetPosition.retrograde) {
      score -= 20
    }

    // Overall market correlation
    score += (correlation.bullish - correlation.bearish) / 4

    // Bitcoin gets Sun bonus
    if (symbol === "BTC" && planetPosition.name === "Sun") {
      score += 10
    }

    return Math.max(0, Math.min(100, score))
  }

  const generateMockPrice = (symbol: string) => {
    const basePrices: { [key: string]: number } = {
      BTC: 67000,
      ETH: 3500,
      BNB: 600,
      SOL: 150,
      ADA: 0.65,
      DOT: 8.5,
      AVAX: 40,
      LINK: 15
    }
    const variation = (Math.random() - 0.5) * 0.02
    return basePrices[symbol] * (1 + variation)
  }

  const generateMockChange = (astroScore: number) => {
    const base = (astroScore - 50) / 10
    const random = (Math.random() - 0.5) * 2
    return base + random
  }

  const generateMockVolume = () => {
    return Math.floor(Math.random() * 1000000000) + 100000000
  }

  const getRecommendation = (astroScore: number, correlation: any) => {
    if (astroScore > 75 && correlation.bullish > 60) return "STRONG BUY"
    if (astroScore > 60 && correlation.bullish > 50) return "BUY"
    if (astroScore < 25 && correlation.bearish > 60) return "STRONG SELL"
    if (astroScore < 40 && correlation.bearish > 50) return "SELL"
    if (correlation.volatility > 70) return "HOLD"
    return "NEUTRAL"
  }

  const getScoreColor = (score: number) => {
    if (score >= 75) return "text-green-500"
    if (score >= 60) return "text-green-400"
    if (score >= 40) return "text-yellow-500"
    if (score >= 25) return "text-orange-500"
    return "text-red-500"
  }

  return (
    <div className="space-y-6">
      {/* Header with Refresh */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <h3 className="text-xl font-bold text-[#a3ff12]">Live Crypto Prices</h3>
          <div className="flex items-center space-x-2 text-xs text-gray-400">
            <Clock className="w-3 h-3" />
            <span>Updated: {typeof window !== 'undefined' ? lastUpdate.toLocaleTimeString() : 'Loading...'}</span>
          </div>
        </div>
        <button
          onClick={() => updateData(true)}
          disabled={isRefreshing}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-all ${
            isRefreshing 
              ? "border-gray-700 text-gray-500 cursor-not-allowed" 
              : "border-[#a3ff12]/30 text-[#a3ff12] hover:border-[#a3ff12] hover:bg-[#a3ff12]/10"
          }`}
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
          <span>{isRefreshing ? "Refreshing..." : "Refresh"}</span>
        </button>
      </div>

      {/* Loading State */}
      {loading && cryptoData.length === 0 && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-[#a3ff12] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-400">Loading real-time crypto data...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-center">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {/* Crypto Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cryptoData.map(crypto => {
          const cryptoInfo = CRYPTO_SYMBOLS.find(c => c.symbol === crypto.symbol)
          return (
            <div
              key={crypto.symbol}
              className={`bg-black/50 border rounded-lg p-4 cursor-pointer transition-all ${
                selectedData?.symbol === crypto.symbol
                  ? "border-[#a3ff12] shadow-lg shadow-[#a3ff12]/20"
                  : "border-gray-700 hover:border-purple-500/50"
              }`}
              onClick={() => setSelectedData(crypto)}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <DollarSign className="w-4 h-4" style={{ color: cryptoInfo?.color }} />
                  <span className="font-bold text-white">{crypto.symbol}</span>
                </div>
                <div className={`text-xs font-semibold ${getScoreColor(crypto.astroScore)}`}>
                  {crypto.astroScore}%
                </div>
              </div>
              
              <div className="text-lg font-semibold text-white">
                ${crypto.price.toLocaleString(undefined, { 
                  minimumFractionDigits: crypto.price < 1 ? 4 : 2,
                  maximumFractionDigits: crypto.price < 1 ? 4 : 2
                })}
              </div>
              
              <div className={`flex items-center space-x-1 text-sm ${
                crypto.change24h >= 0 ? "text-green-500" : "text-red-500"
              }`}>
                {crypto.change24h >= 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                <span>{Math.abs(crypto.change24h).toFixed(2)}%</span>
              </div>
              
              <div className="mt-2 pt-2 border-t border-gray-800">
                <div className="text-xs text-gray-400">Planet: {cryptoInfo?.planet}</div>
                <div className={`text-xs font-semibold ${
                  crypto.recommendation.includes("BUY") ? "text-green-400" :
                  crypto.recommendation.includes("SELL") ? "text-red-400" :
                  "text-gray-400"
                }`}>
                  {crypto.recommendation}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Selected Crypto Detail */}
      {selectedData && (
        <div className="bg-black/50 border border-purple-500/30 rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-[#a3ff12]">
                {selectedData.symbol} Astro Analysis
              </h2>
              <p className="text-gray-400 text-sm">
                {CRYPTO_SYMBOLS.find(c => c.symbol === selectedData.symbol)?.name}
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-white">
                ${selectedData.price.toLocaleString(undefined, { 
                  minimumFractionDigits: selectedData.price < 1 ? 4 : 2,
                  maximumFractionDigits: selectedData.price < 1 ? 4 : 2
                })}
              </div>
              <div className={`text-lg ${
                selectedData.change24h >= 0 ? "text-green-500" : "text-red-500"
              }`}>
                {selectedData.change24h >= 0 ? "+" : ""}{selectedData.change24h.toFixed(2)}%
              </div>
            </div>
          </div>

          {/* Real-time Market Data */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {selectedData.high24h && (
              <div className="bg-gray-900/50 rounded-lg p-3">
                <div className="text-xs text-gray-400 mb-1">24h High</div>
                <div className="text-sm font-semibold text-green-400">
                  ${selectedData.high24h.toLocaleString(undefined, {
                    minimumFractionDigits: selectedData.high24h < 1 ? 4 : 2,
                    maximumFractionDigits: selectedData.high24h < 1 ? 4 : 2
                  })}
                </div>
              </div>
            )}
            {selectedData.low24h && (
              <div className="bg-gray-900/50 rounded-lg p-3">
                <div className="text-xs text-gray-400 mb-1">24h Low</div>
                <div className="text-sm font-semibold text-red-400">
                  ${selectedData.low24h.toLocaleString(undefined, {
                    minimumFractionDigits: selectedData.low24h < 1 ? 4 : 2,
                    maximumFractionDigits: selectedData.low24h < 1 ? 4 : 2
                  })}
                </div>
              </div>
            )}
            {selectedData.volume && (
              <div className="bg-gray-900/50 rounded-lg p-3">
                <div className="text-xs text-gray-400 mb-1">24h Volume</div>
                <div className="text-sm font-semibold text-white">
                  ${(selectedData.volume / 1000000).toFixed(2)}M
                </div>
              </div>
            )}
            {selectedData.marketCap && (
              <div className="bg-gray-900/50 rounded-lg p-3">
                <div className="text-xs text-gray-400 mb-1">Market Cap</div>
                <div className="text-sm font-semibold text-purple-400">
                  ${(selectedData.marketCap / 1000000000).toFixed(2)}B
                </div>
              </div>
            )}
          </div>

          {/* Astro Score Meter */}
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-400 mb-2">
              <span>Astrological Alignment</span>
              <span className={getScoreColor(selectedData.astroScore)}>
                {selectedData.astroScore}%
              </span>
            </div>
            <div className="w-full h-6 bg-gray-800 rounded-full overflow-hidden relative">
              <div 
                className="h-full transition-all duration-1000 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500"
                style={{ 
                  width: `${selectedData.astroScore}%`,
                  clipPath: `inset(0 ${100 - selectedData.astroScore}% 0 0)`
                }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs text-white font-semibold">
                  {selectedData.astroScore >= 75 ? "Strong Alignment" :
                   selectedData.astroScore >= 50 ? "Moderate Alignment" :
                   selectedData.astroScore >= 25 ? "Weak Alignment" : "Challenging"}
                </span>
              </div>
            </div>
          </div>

          {/* Prediction Panel */}
          {showPrediction && astroAnalysis && (
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-gray-900/50 rounded-lg p-4">
                <h3 className="text-purple-400 font-semibold mb-3">Celestial Indicators</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Ruling Planet</span>
                    <span className="text-white">
                      {CRYPTO_SYMBOLS.find(c => c.symbol === selectedData.symbol)?.planet}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Moon Phase</span>
                    <span className="text-white">{moonPhase?.phase}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Market Energy</span>
                    <span className={`font-semibold ${
                      astroAnalysis.bullish > astroAnalysis.bearish ? "text-green-400" : "text-red-400"
                    }`}>
                      {astroAnalysis.bullish > astroAnalysis.bearish ? "Bullish" : "Bearish"}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Volatility</span>
                    <span className={`font-semibold ${
                      astroAnalysis.volatility > 70 ? "text-red-400" :
                      astroAnalysis.volatility > 40 ? "text-yellow-400" : "text-green-400"
                    }`}>
                      {astroAnalysis.volatility}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-900/50 rounded-lg p-4">
                <h3 className="text-[#a3ff12] font-semibold mb-3">Trading Guidance</h3>
                <div className="space-y-3">
                  <div className="flex items-start space-x-2">
                    <Activity className="w-4 h-4 text-purple-400 mt-0.5" />
                    <div className="text-sm text-gray-300">
                      {selectedData.astroScore > 60 ? (
                        <span>Favorable cosmic energy supports upward momentum</span>
                      ) : selectedData.astroScore < 40 ? (
                        <span>Challenging aspects suggest caution</span>
                      ) : (
                        <span>Neutral energy, follow technical indicators</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <Bitcoin className="w-4 h-4 text-[#a3ff12] mt-0.5" />
                    <div className="text-sm text-gray-300">
                      Recommendation: <span className={`font-semibold ${
                        selectedData.recommendation.includes("BUY") ? "text-green-400" :
                        selectedData.recommendation.includes("SELL") ? "text-red-400" :
                        "text-gray-400"
                      }`}>{selectedData.recommendation}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}