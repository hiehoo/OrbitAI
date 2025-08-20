"use client"

import { useEffect, useState } from "react"
import { 
  getCurrentPlanetaryPositions, 
  getMoonPhase, 
  isMercuryRetrograde,
  getDominantEnergy,
  getCryptoCorrelation,
  type PlanetPosition 
} from "@/lib/astro-calculations"
import { TrendingUp, TrendingDown, AlertTriangle, Moon, Zap } from "lucide-react"

interface TransitChartProps {
  updateInterval?: number // in seconds
  showCryptoCorrelation?: boolean
}

export default function TransitChart({ 
  updateInterval = 60,
  showCryptoCorrelation = true 
}: TransitChartProps) {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [positions, setPositions] = useState<PlanetPosition[]>([])
  const [moonPhase, setMoonPhase] = useState<any>(null)
  const [mercuryRetro, setMercuryRetro] = useState(false)
  const [dominantEnergy, setDominantEnergy] = useState<any>(null)
  const [cryptoCorrelation, setCryptoCorrelation] = useState<any>(null)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    const updateData = () => {
      const now = new Date()
      setCurrentTime(now)
      
      const newPositions = getCurrentPlanetaryPositions(now)
      setPositions(newPositions)
      
      setMoonPhase(getMoonPhase(now))
      setMercuryRetro(isMercuryRetrograde(now))
      setDominantEnergy(getDominantEnergy(newPositions))
      
      if (showCryptoCorrelation) {
        setCryptoCorrelation(getCryptoCorrelation(newPositions))
      }
    }

    updateData()
    const interval = setInterval(updateData, updateInterval * 1000)

    return () => clearInterval(interval)
  }, [updateInterval, showCryptoCorrelation])

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case "STRONG BUY": return "text-green-500"
      case "BUY": return "text-green-400"
      case "STRONG SELL": return "text-red-500"
      case "SELL": return "text-red-400"
      case "CAUTION": return "text-yellow-500"
      default: return "text-gray-400"
    }
  }

  return (
    <div className="space-y-6">
      {/* Current Cosmic Time */}
      <div className="bg-black/50 border border-[#a3ff12]/30 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-[#a3ff12]">Current Transit</h2>
          <div className="text-sm text-gray-400">
            {typeof window !== 'undefined' ? currentTime.toLocaleString() : 'Loading...'}
          </div>
        </div>

        {/* Moon Phase & Mercury Retrograde */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-900/50 rounded-lg p-4 border border-purple-500/30">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-purple-400 mb-1">Moon Phase</div>
                <div className="flex items-center space-x-2">
                  <span className="text-3xl">{moonPhase?.emoji || '🌙'}</span>
                  <div>
                    <div className="text-white font-semibold">{moonPhase?.phase || 'Loading...'}</div>
                    <div className="text-xs text-gray-400">
                      {moonPhase ? `${(moonPhase.illumination * 100).toFixed(0)}% illuminated` : 'Calculating...'}
                    </div>
                  </div>
                </div>
              </div>
              <Moon className="w-8 h-8 text-purple-400 opacity-50" />
            </div>
          </div>

          <div className="bg-gray-900/50 rounded-lg p-4 border border-orange-500/30">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-orange-400 mb-1">Mercury Status</div>
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${mercuryRetro ? "bg-red-500 animate-pulse" : "bg-green-500"}`} />
                  <div>
                    <div className="text-white font-semibold">
                      {mercuryRetro ? "Retrograde" : "Direct"}
                    </div>
                    <div className="text-xs text-gray-400">
                      {mercuryRetro ? "Communication challenges" : "Clear communications"}
                    </div>
                  </div>
                </div>
              </div>
              <AlertTriangle className={`w-8 h-8 ${mercuryRetro ? "text-red-500" : "text-gray-600"} opacity-50`} />
            </div>
          </div>
        </div>

        {/* Dominant Energy */}
        {dominantEnergy && (
          <div className="bg-gray-900/50 rounded-lg p-4 border border-[#a3ff12]/30 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-[#a3ff12] mb-1">Dominant Planetary Energy</div>
                <div className="text-2xl font-bold text-white">{dominantEnergy.planet}</div>
                <div className="text-purple-400">{dominantEnergy.energy}</div>
                <div className="text-sm text-gray-400 mt-1">{dominantEnergy.influence}</div>
              </div>
              <Zap className="w-12 h-12 text-[#a3ff12] opacity-50" />
            </div>
          </div>
        )}

        {/* Live Planetary Positions */}
        <div>
          <h3 className="text-lg font-semibold text-purple-400 mb-3">Live Planetary Positions</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {positions.map(planet => (
              <div 
                key={planet.name}
                className="bg-gray-900/30 rounded p-2 border border-gray-700 hover:border-purple-500/50 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg">{planet.symbol}</span>
                  {planet.retrograde && <span className="text-xs text-red-500">R</span>}
                </div>
                <div className="text-xs text-gray-400">{planet.name}</div>
                <div className="text-xs text-purple-400">{planet.zodiacSign}</div>
                <div className="text-xs text-gray-500">{planet.degree.toFixed(1)}°</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Crypto Correlation Panel */}
      {showCryptoCorrelation && cryptoCorrelation && (
        <div className="bg-black/50 border border-purple-500/30 rounded-lg p-6">
          <h2 className="text-2xl font-bold text-purple-400 mb-6">Orbital Trading Signals</h2>
          
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <div className="text-center">
              <div className="text-sm text-gray-400 mb-1">Bullish Energy</div>
              <div className="text-3xl font-bold text-green-500">{cryptoCorrelation.bullish}%</div>
              <TrendingUp className="w-6 h-6 text-green-500 mx-auto mt-2" />
            </div>
            
            <div className="text-center">
              <div className="text-sm text-gray-400 mb-1">Bearish Energy</div>
              <div className="text-3xl font-bold text-red-500">{cryptoCorrelation.bearish}%</div>
              <TrendingDown className="w-6 h-6 text-red-500 mx-auto mt-2" />
            </div>
            
            <div className="text-center">
              <div className="text-sm text-gray-400 mb-1">Volatility Index</div>
              <div className="text-3xl font-bold text-yellow-500">{cryptoCorrelation.volatility}%</div>
              <AlertTriangle className="w-6 h-6 text-yellow-500 mx-auto mt-2" />
            </div>
            
            <div className="text-center">
              <div className="text-sm text-gray-400 mb-1">Signal</div>
              <div className={`text-2xl font-bold ${getRecommendationColor(cryptoCorrelation.recommendation)}`}>
                {cryptoCorrelation.recommendation}
              </div>
            </div>
          </div>

          {/* Volatility Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-400">
              <span>Market Volatility</span>
              <span>{cryptoCorrelation.volatility}%</span>
            </div>
            <div className="w-full h-4 bg-gray-800 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-1000 ${
                  cryptoCorrelation.volatility > 70 ? "bg-red-500" :
                  cryptoCorrelation.volatility > 40 ? "bg-yellow-500" : "bg-green-500"
                }`}
                style={{ width: `${cryptoCorrelation.volatility}%` }}
              />
            </div>
          </div>

          {/* Trading Advice */}
          <div className="mt-6 p-4 bg-gray-900/50 rounded-lg border border-gray-700">
            <div className="text-sm text-[#a3ff12] mb-2">Celestial Trading Advice</div>
            <div className="text-gray-300 text-sm leading-relaxed">
              {cryptoCorrelation.volatility > 70 && (
                <p>⚠️ High cosmic volatility detected. Consider reducing position sizes and setting tight stop-losses.</p>
              )}
              {mercuryRetro && (
                <p>☿ Mercury retrograde may cause technical glitches and miscommunications. Double-check all trades.</p>
              )}
              {moonPhase.phase === "Full Moon" && (
                <p>🌕 Full moon energy can amplify emotions. Avoid impulsive trading decisions.</p>
              )}
              {cryptoCorrelation.recommendation === "STRONG BUY" && (
                <p>✨ Planetary alignments favor bullish momentum. Look for entry opportunities on dips.</p>
              )}
              {cryptoCorrelation.recommendation === "STRONG SELL" && (
                <p>🔻 Challenging aspects suggest bearish pressure. Consider protective strategies.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}