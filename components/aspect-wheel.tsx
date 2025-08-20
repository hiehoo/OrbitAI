"use client"

import { useEffect, useRef, useState } from "react"
import { calculateAspects, getCurrentPlanetaryPositions, type AspectData } from "@/lib/astro-calculations"

interface AspectWheelProps {
  size?: number
  animated?: boolean
  showStrength?: boolean
}

const ASPECT_INFO = [
  { name: "Conjunction", symbol: "☌", degree: 0, color: "#a3ff12", meaning: "Unity, intensity" },
  { name: "Sextile", symbol: "⚹", degree: 60, color: "#00ff00", meaning: "Opportunity, harmony" },
  { name: "Square", symbol: "□", degree: 90, color: "#ff0000", meaning: "Challenge, tension" },
  { name: "Trine", symbol: "△", degree: 120, color: "#0000ff", meaning: "Flow, ease" },
  { name: "Opposition", symbol: "☍", degree: 180, color: "#ff00ff", meaning: "Polarity, balance" }
]

export default function AspectWheel({ 
  size = 400, 
  animated = true,
  showStrength = true 
}: AspectWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [aspects, setAspects] = useState<AspectData[]>([])
  const rotationRef = useRef(0)
  const animationFrameRef = useRef<number>()
  const [selectedAspect, setSelectedAspect] = useState<AspectData | null>(null)

  useEffect(() => {
    const updateAspects = () => {
      const positions = getCurrentPlanetaryPositions()
      const calculatedAspects = calculateAspects(positions)
      setAspects(calculatedAspects)
    }

    updateAspects()
    const interval = setInterval(updateAspects, 60000) // Update every minute

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const centerX = size / 2
    const centerY = size / 2
    const radius = size / 2 - 40

    const draw = () => {
      const rotation = rotationRef.current
      ctx.clearRect(0, 0, size, size)

      // Background
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius)
      gradient.addColorStop(0, "rgba(10, 10, 10, 0.9)")
      gradient.addColorStop(1, "rgba(10, 10, 10, 0.3)")
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, size, size)

      // Draw aspect wheel sections
      ASPECT_INFO.forEach((aspectType, index) => {
        const startAngle = (index * 72 - 90 + rotation) * (Math.PI / 180)
        const endAngle = ((index + 1) * 72 - 90 + rotation) * (Math.PI / 180)

        // Draw section
        ctx.beginPath()
        ctx.moveTo(centerX, centerY)
        ctx.arc(centerX, centerY, radius, startAngle, endAngle)
        ctx.closePath()
        
        // Fill with gradient
        const sectionGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius)
        sectionGradient.addColorStop(0, aspectType.color + "10")
        sectionGradient.addColorStop(1, aspectType.color + "05")
        ctx.fillStyle = sectionGradient
        ctx.fill()
        
        // Draw border
        ctx.strokeStyle = aspectType.color + "40"
        ctx.lineWidth = 2
        ctx.stroke()

        // Draw aspect symbol
        const midAngle = (startAngle + endAngle) / 2
        const symbolX = centerX + (radius * 0.7) * Math.cos(midAngle)
        const symbolY = centerY + (radius * 0.7) * Math.sin(midAngle)

        ctx.save()
        ctx.translate(symbolX, symbolY)
        ctx.rotate(midAngle + Math.PI / 2)
        ctx.font = "24px sans-serif"
        ctx.fillStyle = aspectType.color
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(aspectType.symbol, 0, 0)
        ctx.restore()

        // Draw aspect name
        const nameX = centerX + (radius * 0.45) * Math.cos(midAngle)
        const nameY = centerY + (radius * 0.45) * Math.sin(midAngle)

        ctx.save()
        ctx.translate(nameX, nameY)
        ctx.rotate(midAngle + Math.PI / 2)
        ctx.font = "10px sans-serif"
        ctx.fillStyle = aspectType.color + "80"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(aspectType.name, 0, 0)
        ctx.restore()
      })

      // Draw center circle
      ctx.beginPath()
      ctx.arc(centerX, centerY, radius * 0.2, 0, 2 * Math.PI)
      ctx.fillStyle = "rgba(10, 10, 10, 0.8)"
      ctx.fill()
      ctx.strokeStyle = "#a3ff12"
      ctx.lineWidth = 2
      ctx.stroke()

      // Draw active aspects count in center
      const activeAspects = aspects.filter(a => a.strength === "exact" || a.strength === "strong")
      ctx.font = "bold 24px sans-serif"
      ctx.fillStyle = "#a3ff12"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(String(activeAspects.length), centerX, centerY - 5)
      ctx.font = "10px sans-serif"
      ctx.fillStyle = "#a3ff12"
      ctx.fillText("ACTIVE", centerX, centerY + 10)

      if (animated) {
        rotationRef.current = (rotationRef.current + 0.2) % 360
        animationFrameRef.current = requestAnimationFrame(draw)
      }
    }

    draw()

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [size, animated, aspects])

  return (
    <div className="space-y-6">
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={size}
          height={size}
          className="rounded-lg mx-auto"
        />
      </div>

      {/* Aspect List */}
      <div className="bg-black/50 border border-purple-500/30 rounded-lg p-4">
        <h3 className="text-purple-400 font-bold mb-3">Current Aspects</h3>
        <div className="space-y-2 max-h-[300px] overflow-y-auto">
          {aspects.length === 0 ? (
            <p className="text-gray-400 text-sm">Calculating aspects...</p>
          ) : (
            aspects
              .sort((a, b) => {
                const strengthOrder = { exact: 0, strong: 1, moderate: 2, weak: 3 }
                return (strengthOrder[a.strength] || 3) - (strengthOrder[b.strength] || 3)
              })
              .map((aspect, idx) => {
                const aspectInfo = ASPECT_INFO.find(a => a.name === aspect.type)
                return (
                  <div
                    key={idx}
                    className={`p-3 rounded border transition-all cursor-pointer ${
                      selectedAspect === aspect 
                        ? "border-[#a3ff12] bg-[#a3ff12]/10" 
                        : "border-gray-700 bg-gray-900/30 hover:border-gray-600"
                    }`}
                    onClick={() => setSelectedAspect(selectedAspect === aspect ? null : aspect)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <span 
                          className="text-2xl"
                          style={{ color: aspectInfo?.color }}
                        >
                          {aspectInfo?.symbol}
                        </span>
                        <div>
                          <div className="text-sm text-white">
                            {aspect.planet1} - {aspect.planet2}
                          </div>
                          <div className="text-xs text-gray-400">
                            {aspect.type}
                          </div>
                        </div>
                      </div>
                      {showStrength && (
                        <div className="text-right">
                          <div className={`text-xs font-semibold ${
                            aspect.strength === "exact" ? "text-[#a3ff12]" :
                            aspect.strength === "strong" ? "text-green-400" :
                            aspect.strength === "moderate" ? "text-yellow-400" : "text-gray-400"
                          }`}>
                            {aspect.strength.toUpperCase()}
                          </div>
                          <div className="text-xs text-gray-500">
                            Orb: {aspect.orb.toFixed(1)}°
                          </div>
                        </div>
                      )}
                    </div>
                    {selectedAspect === aspect && aspectInfo && (
                      <div className="mt-3 pt-3 border-t border-gray-700">
                        <p className="text-xs text-gray-300">
                          <span className="text-purple-400">Meaning:</span> {aspectInfo.meaning}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          This aspect creates a {aspect.degree}° angle between the planets, 
                          influencing their energies to {aspectInfo.name === "Square" ? "challenge" : 
                          aspectInfo.name === "Trine" || aspectInfo.name === "Sextile" ? "harmonize" : 
                          aspectInfo.name === "Opposition" ? "balance" : "merge"}.
                        </p>
                      </div>
                    )}
                  </div>
                )
              })
          )}
        </div>
      </div>

      {/* Aspect Legend */}
      <div className="grid grid-cols-5 gap-2">
        {ASPECT_INFO.map(aspect => (
          <div 
            key={aspect.name}
            className="text-center p-2 bg-gray-900/30 rounded border border-gray-700"
          >
            <div className="text-2xl" style={{ color: aspect.color }}>
              {aspect.symbol}
            </div>
            <div className="text-xs text-gray-400 mt-1">{aspect.name}</div>
          </div>
        ))}
      </div>
    </div>
  )
}