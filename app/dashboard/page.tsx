"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { generateOrbitSignal, fetchCryptoPrices, CryptoPrice } from "@/lib/crypto-service"

export default function OrbitDashboard() {
  const [signals, setSignals] = useState<any[]>([])
  const [prices, setPrices] = useState<CryptoPrice[]>([])
  const [selectedSignal, setSelectedSignal] = useState<any>(null)
  const [orbitStatus, setOrbitStatus] = useState("ALIGNED")
  const [activeView, setActiveView] = useState<'signals' | 'charts' | 'astro'>('signals')

  // Fetch prices and generate signals
  useEffect(() => {
    const loadPricesAndGenerateSignals = async () => {
      const cryptoPrices = await fetchCryptoPrices()
      setPrices(cryptoPrices)
      
      // Generate orbit signals for all pairs
      const newSignals = cryptoPrices.map((price, index) => ({
        id: index + 1,
        ...generateOrbitSignal(price.symbol, price.price)
      }))
      setSignals(newSignals)
    }
    
    loadPricesAndGenerateSignals()
    
    // Generate new signals periodically
    const signalInterval = setInterval(() => {
      if (prices.length > 0) {
        const randomPrice = prices[Math.floor(Math.random() * prices.length)]
        const newSignal = {
          id: Date.now(),
          ...generateOrbitSignal(randomPrice.symbol, randomPrice.price)
        }
        setSignals(prev => [newSignal, ...prev.slice(0, 5)])
      }
    }, 20000) // New signal every 20 seconds
    
    return () => clearInterval(signalInterval)
  }, [prices])

  // Update orbit status
  useEffect(() => {
    const interval = setInterval(() => {
      const statuses = ["ALIGNED", "SHIFTING", "RETROGRADE", "HARMONIOUS"]
      setOrbitStatus(statuses[Math.floor(Math.random() * statuses.length)])
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-[#0a0a0a] relative overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/background.png"
          alt="Orbit background"
          fill
          className="object-cover opacity-25"
          quality={50}
          priority
          sizes="100vw"
        />
      </div>

      {/* Orbit gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-transparent to-blue-900/20 pointer-events-none z-10"></div>

      {/* Green glow border effect */}
      <div className="absolute inset-0 border-[1px] border-[#a3ff12] shadow-[0_0_30px_#a3ff12] m-8 pointer-events-none"></div>

      {/* Header */}
      <header className="relative z-50 border-b border-[#a3ff12]/20 backdrop-blur-sm bg-black/50">
        <div className="container mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#a3ff12] to-purple-500 flex items-center justify-center animate-pulse">
                  <div className="w-5 h-5 rounded-full border-2 border-black"></div>
                </div>
                <h1 className="text-xl font-bold">
                  <span className="text-[#a3ff12]">ORBIT</span>
                  <span className="text-purple-400">TRADING</span>
                </h1>
              </Link>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="hidden md:flex items-center gap-2 text-xs">
                <div className="w-2 h-2 bg-[#a3ff12] rounded-full animate-pulse"></div>
                <span className="text-gray-400">ORBIT STATUS:</span>
                <span className="text-[#a3ff12]">{orbitStatus}</span>
              </div>
              <Link href="/" className="text-purple-400 hover:text-[#a3ff12] transition-colors text-sm">
                BACK TO HOME
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-8 py-8 relative z-10">
        {/* System Status Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "AI ACCURACY", value: "94.7%", icon: "🧠", color: "text-[#a3ff12]" },
            { label: "ORBIT ALIGNMENT", value: "HIGH", icon: "✨", color: "text-purple-400" },
            { label: "LUNA INFLUENCE", value: "+23%", icon: "🌙", color: "text-blue-400" },
            { label: "RISK LEVEL", value: "BALANCED", icon: "⚖️", color: "text-yellow-400" },
          ].map((stat, index) => (
            <div
              key={index}
              className="bg-black/50 border border-[#a3ff12]/30 p-4 rounded-lg hover:border-[#a3ff12]/50 transition-all"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl mb-2">{stat.icon}</div>
                  <div className="text-xs text-gray-600">{stat.label}</div>
                  <div className={`text-lg font-bold ${stat.color}`}>{stat.value}</div>
                </div>
                <div className="w-2 h-2 bg-[#a3ff12] rounded-full animate-pulse opacity-50"></div>
              </div>
            </div>
          ))}
        </div>

        {/* View Toggle */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveView('signals')}
            className={`px-6 py-2 rounded-lg transition-all ${
              activeView === 'signals'
                ? 'bg-[#a3ff12]/20 border border-[#a3ff12] text-[#a3ff12]'
                : 'bg-gray-800/50 border border-gray-700 text-gray-400 hover:text-gray-300'
            }`}
          >
            🤖 AI Signals
          </button>
          <button
            onClick={() => setActiveView('charts')}
            className={`px-6 py-2 rounded-lg transition-all ${
              activeView === 'charts'
                ? 'bg-[#a3ff12]/20 border border-[#a3ff12] text-[#a3ff12]'
                : 'bg-gray-800/50 border border-gray-700 text-gray-400 hover:text-gray-300'
            }`}
          >
            📊 Market Analysis
          </button>
          <button
            onClick={() => setActiveView('astro')}
            className={`px-6 py-2 rounded-lg transition-all ${
              activeView === 'astro'
                ? 'bg-[#a3ff12]/20 border border-[#a3ff12] text-[#a3ff12]'
                : 'bg-gray-800/50 border border-gray-700 text-gray-400 hover:text-gray-300'
            }`}
          >
            🔮 Astro Forecast
          </button>
        </div>

        {/* Main Content */}
        {activeView === 'signals' && (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Trading Signals Panel */}
            <div className="lg:col-span-2">
              <div className="bg-black/50 border border-[#a3ff12]/30 rounded-lg p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-[#a3ff12] flex items-center gap-3">
                    ⚡ ORBIT TRADING SIGNALS
                  </h2>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#a3ff12] rounded-full animate-pulse"></div>
                    <span className="text-xs text-gray-500">LIVE</span>
                  </div>
                </div>

                <div className="space-y-3">
                  {signals.map((signal, index) => (
                    <div
                      key={signal.id}
                      onClick={() => setSelectedSignal(signal)}
                      className="p-4 border border-gray-800 rounded-lg hover:border-[#a3ff12]/30 transition-all bg-black/30 cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className={`flex items-center gap-2 text-sm ${
                            signal.type === "BUY" ? "text-green-500" : "text-red-500"
                          }`}>
                            {signal.type === "BUY" ? "📈" : "📉"}
                            {signal.type}
                          </div>
                          <div>
                            <div className="text-white font-bold">{signal.coin}</div>
                            <div className="text-gray-500 text-sm">{signal.price}</div>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="text-sm text-gray-400">
                            <span className="text-[#a3ff12] font-bold">{signal.confidence}%</span> confidence
                          </div>
                          <div className="text-xs text-purple-400 mt-1">
                            🌟 {signal.orbitInfluence}% orbit
                          </div>
                          <div className="flex items-center gap-3 text-xs mt-1">
                            <span className="text-gray-500">{signal.profit}</span>
                            <span className={`px-2 py-0.5 rounded ${
                              signal.risk === "LOW" ? "bg-green-900/30 text-green-500" :
                              signal.risk === "MEDIUM" ? "bg-yellow-900/30 text-yellow-500" :
                              "bg-red-900/30 text-red-500"
                            }`}>
                              {signal.risk}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-2 text-xs text-gray-500">{signal.reason}</div>
                      <div className="mt-2 text-xs text-gray-700">{signal.timestamp}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Side Panel */}
            <div className="space-y-6">
              {/* Performance Metrics */}
              <div className="bg-black/50 border border-purple-500/30 rounded-lg p-6">
                <h3 className="text-lg font-bold text-purple-400 mb-4 flex items-center gap-2">
                  📊 ORBIT PERFORMANCE
                </h3>
                
                <div className="space-y-4">
                  {[
                    { label: "24H PROFIT", value: "+47.8%", positive: true },
                    { label: "ASTRO ACCURACY", value: "92.3%", positive: true },
                    { label: "ORBIT WINS", value: "127/135", positive: true },
                    { label: "LUNA PHASE ROI", value: "+234%", positive: true },
                  ].map((metric, index) => (
                    <div key={index}>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-600">{metric.label}</span>
                        <div className={`font-bold ${metric.positive ? "text-[#a3ff12]" : "text-red-500"}`}>
                          {metric.value}
                        </div>
                      </div>
                      <div className="mt-2 h-1 bg-gray-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${metric.positive ? "bg-gradient-to-r from-[#a3ff12] to-purple-500" : "bg-red-500/50"}`}
                          style={{ width: metric.positive ? "85%" : "21%" }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Orbital Events */}
              <div className="bg-black/50 border border-[#a3ff12]/30 rounded-lg p-6">
                <h3 className="text-lg font-bold text-[#a3ff12] mb-4 flex items-center gap-2">
                  🌌 ORBITAL EVENTS
                </h3>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">MERCURY</span>
                    <span className="text-sm text-purple-400">Direct ✅</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">MOON PHASE</span>
                    <span className="text-sm text-blue-400">Waxing 🌔</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">JUPITER</span>
                    <span className="text-sm text-[#a3ff12]">Trine ♃</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">NEXT ECLIPSE</span>
                    <span className="text-sm text-yellow-400">12 days</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeView === 'charts' && (
          <div className="bg-black/50 border border-purple-500/30 rounded-lg p-6">
            <h2 className="text-xl font-bold text-purple-400 mb-6">ORBIT MARKET ANALYSIS</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {prices.map((price) => (
                <div key={price.symbol} className="border border-gray-800 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-[#a3ff12] font-bold">{price.symbol}</h3>
                    <span className={`text-sm ${price.change24hPercent > 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {price.change24hPercent > 0 ? '+' : ''}{price.change24hPercent.toFixed(2)}%
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-white">${price.price.toFixed(2)}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    H: ${price.high24h.toFixed(2)} | L: ${price.low24h.toFixed(2)}
                  </div>
                  <div className="mt-2 h-20 bg-gradient-to-r from-purple-900/20 to-[#a3ff12]/20 rounded flex items-center justify-center">
                    <span className="text-xs text-gray-600">Chart visualization</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeView === 'astro' && (
          <div className="bg-black/50 border border-[#a3ff12]/30 rounded-lg p-6">
            <h2 className="text-xl font-bold text-[#a3ff12] mb-6 text-center">🔮 ASTROLOGICAL FORECAST</h2>
            <div className="max-w-2xl mx-auto text-center">
              <div className="mb-8">
                <div className="text-6xl mb-4">♃ ☍ ♅</div>
                <h3 className="text-2xl text-purple-400 mb-2">Jupiter Opposition Uranus</h3>
                <p className="text-gray-400">
                  Major orbit event approaching. Historical data shows 87% correlation with significant market movements.
                  Prepare for volatility and unexpected opportunities.
                </p>
              </div>
              
              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="bg-purple-900/20 rounded-lg p-4">
                  <div className="text-2xl mb-2">🌙</div>
                  <div className="text-sm text-purple-400">Lunar Cycle</div>
                  <div className="text-xs text-gray-500 mt-1">Buy signal in 3 days</div>
                </div>
                <div className="bg-[#a3ff12]/20 rounded-lg p-4">
                  <div className="text-2xl mb-2">⭐</div>
                  <div className="text-sm text-[#a3ff12]">Venus Alignment</div>
                  <div className="text-xs text-gray-500 mt-1">Prosperity phase active</div>
                </div>
                <div className="bg-blue-900/20 rounded-lg p-4">
                  <div className="text-2xl mb-2">🪐</div>
                  <div className="text-sm text-blue-400">Saturn Return</div>
                  <div className="text-xs text-gray-500 mt-1">Long-term hold advised</div>
                </div>
              </div>

              <div className="border-t border-gray-800 pt-6">
                <h4 className="text-purple-400 font-bold mb-4">ORBIT TRADING CALENDAR</h4>
                <div className="space-y-2 text-left">
                  <div className="flex justify-between items-center p-2 hover:bg-gray-900/50 rounded">
                    <span className="text-sm text-gray-400">Mercury Direct</span>
                    <span className="text-xs text-[#a3ff12]">BUY SIGNAL</span>
                  </div>
                  <div className="flex justify-between items-center p-2 hover:bg-gray-900/50 rounded">
                    <span className="text-sm text-gray-400">Full Moon (3 days)</span>
                    <span className="text-xs text-yellow-400">CAUTION</span>
                  </div>
                  <div className="flex justify-between items-center p-2 hover:bg-gray-900/50 rounded">
                    <span className="text-sm text-gray-400">Mars-Jupiter Trine (7 days)</span>
                    <span className="text-xs text-[#a3ff12]">STRONG BUY</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Signal Details Modal */}
        {selectedSignal && (
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedSignal(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-md w-full bg-black/90 border border-[#a3ff12]/50 rounded-lg p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-[#a3ff12]">ORBIT SIGNAL DETAILS</h3>
                <button
                  onClick={() => setSelectedSignal(null)}
                  className="text-gray-500 hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-gray-600 mb-1">PAIR</div>
                    <div className="font-bold text-white">{selectedSignal.coin}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-600 mb-1">ACTION</div>
                    <div className={`font-bold ${selectedSignal.type === "BUY" ? "text-green-500" : "text-red-500"}`}>
                      {selectedSignal.type}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-600 mb-1">ENTRY</div>
                    <div className="font-bold text-white">{selectedSignal.price}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-600 mb-1">CONFIDENCE</div>
                    <div className="font-bold text-[#a3ff12]">{selectedSignal.confidence}%</div>
                  </div>
                </div>
                
                <div className="p-4 bg-purple-900/20 rounded-lg border border-purple-500/30">
                  <div className="text-xs text-purple-400 mb-2">ORBIT INFLUENCE</div>
                  <div className="text-2xl font-bold text-purple-400 mb-2">{selectedSignal.orbitInfluence}%</div>
                  <p className="text-sm text-gray-400">{selectedSignal.reason}</p>
                </div>
                
                <div className="flex gap-3 mt-6">
                  <button className="flex-1 px-4 py-2 bg-gradient-to-r from-[#a3ff12] to-purple-500 text-black font-bold rounded hover:opacity-90 transition-opacity">
                    EXECUTE TRADE
                  </button>
                  <button
                    onClick={() => setSelectedSignal(null)}
                    className="flex-1 px-4 py-2 border border-gray-700 text-gray-400 font-bold rounded hover:border-gray-500 transition-colors"
                  >
                    CANCEL
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}