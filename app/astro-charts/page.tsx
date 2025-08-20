"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import AstroChartBase from "@/components/astro-chart-base"
import NatalChart from "@/components/natal-chart"
import TransitChart from "@/components/transit-chart"
import AspectWheel from "@/components/aspect-wheel"
import CryptoAstroOverlay from "@/components/crypto-astro-overlay"
import ZodiacLegend from "@/components/zodiac-legend"
import { ArrowLeft, Star, Moon, Sun, Activity, TrendingUp, Calendar } from "lucide-react"

export default function AstroChartsPage() {
  const [activeTab, setActiveTab] = useState("transit")
  const [selectedCrypto, setSelectedCrypto] = useState("BTC")
  const [stars, setStars] = useState<Array<{ id: number; style: React.CSSProperties }>>([])

  // Generate stars only on client side to avoid hydration mismatch
  useEffect(() => {
    const generateStars = () => {
      return [...Array(50)].map((_, i) => ({
        id: i,
        style: {
          width: Math.random() * 3 + "px",
          height: Math.random() * 3 + "px",
          left: Math.random() * 100 + "%",
          top: Math.random() * 100 + "%",
          animationDelay: Math.random() * 5 + "s",
          opacity: Math.random() * 0.8 + 0.2
        }
      }))
    }
    setStars(generateStars())
  }, [])

  const tabs = [
    { id: "transit", label: "Live Transit", icon: Activity },
    { id: "natal", label: "Natal Chart", icon: Star },
    { id: "aspects", label: "Aspects", icon: Sun },
    { id: "crypto", label: "Crypto Overlay", icon: TrendingUp },
  ]

  return (
    <div className="min-h-screen bg-[#0a0a0a] relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-transparent to-[#a3ff12]/10"></div>
      
      {/* Star field effect */}
      <div className="absolute inset-0">
        {stars.map((star) => (
          <div
            key={star.id}
            className="absolute rounded-full bg-white animate-pulse"
            style={star.style}
          />
        ))}
      </div>

      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-[#a3ff12]/30 bg-black/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Link 
                  href="/"
                  className="flex items-center space-x-2 text-gray-400 hover:text-[#a3ff12] transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>Back</span>
                </Link>
                <div className="w-px h-8 bg-gray-700"></div>
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#a3ff12] to-purple-500 flex items-center justify-center">
                      <Moon className="w-6 h-6 text-black" />
                    </div>
                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#a3ff12] to-purple-500 blur-lg opacity-50"></div>
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-[#a3ff12]">Astro Charts</h1>
                    <p className="text-xs text-gray-400">Celestial Trading Analysis</p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <Link 
                  href="/luna-chat"
                  className="px-4 py-2 bg-gradient-to-r from-[#a3ff12] to-purple-500 text-black font-semibold rounded-full hover:shadow-lg hover:shadow-[#a3ff12]/50 transition-all"
                >
                  Chat with Luna
                </Link>
              </div>
            </div>
          </div>
        </header>

        {/* Tab Navigation */}
        <div className="border-b border-gray-800 bg-black/30">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex space-x-1">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-6 py-4 transition-all relative ${
                    activeTab === tab.id
                      ? "text-[#a3ff12]"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  <span className="font-medium">{tab.label}</span>
                  {activeTab === tab.id && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#a3ff12] to-purple-500"></div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-6 py-8">
          {/* Transit Tab */}
          {activeTab === "transit" && (
            <div className="space-y-8">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Live Planetary Transit</h2>
                <p className="text-gray-400">Real-time celestial positions and crypto correlations</p>
              </div>
              
              <div className="space-y-8">
                <div className="grid lg:grid-cols-2 gap-8">
                  <div className="bg-black/50 border border-[#a3ff12]/30 rounded-lg p-6">
                    <h3 className="text-xl font-bold text-[#a3ff12] mb-4">Zodiac Wheel</h3>
                    <div className="flex justify-center">
                      <AstroChartBase 
                        size={450}
                        showHouses={true}
                        showZodiacSymbols={true}
                        animated={true}
                        glowEffect={true}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <TransitChart 
                      updateInterval={60}
                      showCryptoCorrelation={true}
                    />
                  </div>
                </div>
                
                {/* Zodiac Legend */}
                <ZodiacLegend orientation="horizontal" />
              </div>
            </div>
          )}

          {/* Natal Chart Tab */}
          {activeTab === "natal" && (
            <div className="space-y-8">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Personal Natal Chart</h2>
                <p className="text-gray-400">Your unique celestial blueprint for trading</p>
              </div>

              <div className="bg-black/50 border border-purple-500/30 rounded-lg p-6">
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-purple-400 mb-4">Birth Information</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">Birth Date</label>
                      <input 
                        type="date" 
                        className="w-full px-4 py-2 bg-gray-900/50 border border-gray-700 rounded-lg text-white focus:border-[#a3ff12] focus:outline-none"
                        defaultValue="1990-01-01"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">Birth Time</label>
                      <input 
                        type="time" 
                        className="w-full px-4 py-2 bg-gray-900/50 border border-gray-700 rounded-lg text-white focus:border-[#a3ff12] focus:outline-none"
                        defaultValue="12:00"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">Birth Location</label>
                      <input 
                        type="text" 
                        placeholder="New York, NY"
                        className="w-full px-4 py-2 bg-gray-900/50 border border-gray-700 rounded-lg text-white focus:border-[#a3ff12] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-center">
                  <NatalChart 
                    size={500}
                    showAspects={true}
                    showPlanetInfo={true}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Aspects Tab */}
          {activeTab === "aspects" && (
            <div className="space-y-8">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Planetary Aspects</h2>
                <p className="text-gray-400">Current celestial relationships and their market influence</p>
              </div>

              <div className="max-w-2xl mx-auto">
                <AspectWheel 
                  size={400}
                  animated={true}
                  showStrength={true}
                />
              </div>
            </div>
          )}

          {/* Crypto Overlay Tab */}
          {activeTab === "crypto" && (
            <div className="space-y-8">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Crypto-Astro Analysis</h2>
                <p className="text-gray-400">Cryptocurrency correlations with planetary energies</p>
              </div>

              <div className="mb-6">
                <div className="flex items-center justify-center space-x-2">
                  <span className="text-gray-400">Select Crypto:</span>
                  <select 
                    value={selectedCrypto}
                    onChange={(e) => setSelectedCrypto(e.target.value)}
                    className="px-4 py-2 bg-gray-900/50 border border-gray-700 rounded-lg text-white focus:border-[#a3ff12] focus:outline-none"
                  >
                    <option value="BTC">Bitcoin (BTC)</option>
                    <option value="ETH">Ethereum (ETH)</option>
                    <option value="BNB">Binance Coin (BNB)</option>
                    <option value="SOL">Solana (SOL)</option>
                    <option value="ADA">Cardano (ADA)</option>
                    <option value="DOT">Polkadot (DOT)</option>
                    <option value="AVAX">Avalanche (AVAX)</option>
                    <option value="LINK">Chainlink (LINK)</option>
                  </select>
                </div>
              </div>

              <CryptoAstroOverlay 
                selectedCrypto={selectedCrypto}
                showPrediction={true}
              />
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="mt-20 border-t border-gray-800 bg-black/50">
          <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-400">
                <Calendar className="inline w-4 h-4 mr-2" />
                Charts update every minute with real-time celestial data
              </div>
              <div className="flex items-center space-x-6">
                <Link href="/dashboard" className="text-gray-400 hover:text-[#a3ff12] transition-colors">
                  Dashboard
                </Link>
                <Link href="/luna-chat" className="text-gray-400 hover:text-[#a3ff12] transition-colors">
                  Luna AI
                </Link>
                <Link href="/" className="text-gray-400 hover:text-[#a3ff12] transition-colors">
                  Home
                </Link>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}