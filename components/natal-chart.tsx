"use client"

import { useEffect, useRef, useState } from "react"
import { getCurrentPlanetaryPositions, calculateAspects, type PlanetPosition, type AspectData } from "@/lib/astro-calculations"
import AstroChartBase from "./astro-chart-base"

interface NatalChartProps {
  birthDate?: Date
  birthTime?: string
  birthLocation?: { lat: number; lng: number }
  size?: number
  showAspects?: boolean
  showPlanetInfo?: boolean
}

const PLANET_COLORS: { [key: string]: string } = {
  Sun: "#FFD700",
  Moon: "#C0C0C0",
  Mercury: "#FFA500",
  Venus: "#FFC0CB",
  Mars: "#FF0000",
  Jupiter: "#FF8C00",
  Saturn: "#8B4513",
  Uranus: "#00CED1",
  Neptune: "#4169E1",
  Pluto: "#8B008B"
}

const ASPECT_COLORS: { [key: string]: string } = {
  Conjunction: "#a3ff12",
  Sextile: "#00ff00",
  Square: "#ff0000",
  Trine: "#0000ff",
  Opposition: "#ff00ff"
}

export default function NatalChart({
  birthDate = new Date(),
  birthTime = "12:00",
  birthLocation = { lat: 40.7128, lng: -74.0060 }, // Default: New York
  size = 500,
  showAspects = true,
  showPlanetInfo = true
}: NatalChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [planetPositions, setPlanetPositions] = useState<PlanetPosition[]>([])
  const [aspects, setAspects] = useState<AspectData[]>([])
  const [hoveredPlanet, setHoveredPlanet] = useState<string | null>(null)

  useEffect(() => {
    // Calculate birth chart positions
    const positions = getCurrentPlanetaryPositions(birthDate)
    setPlanetPositions(positions)
    
    if (showAspects) {
      const calculatedAspects = calculateAspects(positions)
      setAspects(calculatedAspects)
    }
  }, [birthDate, showAspects])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const centerX = size / 2
    const centerY = size / 2
    const outerRadius = size / 2 - 30
    const innerRadius = outerRadius * 0.7
    const planetRadius = outerRadius * 0.85

    const drawNatalChart = () => {
      ctx.clearRect(0, 0, size, size)

      // Draw aspect lines
      if (showAspects) {
        aspects.forEach(aspect => {
          const planet1 = planetPositions.find(p => p.name === aspect.planet1)
          const planet2 = planetPositions.find(p => p.name === aspect.planet2)
          
          if (planet1 && planet2) {
            const angle1 = (planet1.degree - 90) * (Math.PI / 180)
            const angle2 = (planet2.degree - 90) * (Math.PI / 180)
            
            const x1 = centerX + planetRadius * Math.cos(angle1)
            const y1 = centerY + planetRadius * Math.sin(angle1)
            const x2 = centerX + planetRadius * Math.cos(angle2)
            const y2 = centerY + planetRadius * Math.sin(angle2)

            ctx.beginPath()
            ctx.moveTo(x1, y1)
            ctx.lineTo(x2, y2)
            ctx.strokeStyle = ASPECT_COLORS[aspect.type] || "#666"
            ctx.globalAlpha = aspect.strength === "exact" ? 1 : 
                             aspect.strength === "strong" ? 0.7 :
                             aspect.strength === "moderate" ? 0.5 : 0.3
            ctx.lineWidth = aspect.strength === "exact" ? 2 : 1
            ctx.setLineDash(aspect.type === "Square" ? [5, 5] : [])
            ctx.stroke()
            ctx.setLineDash([])
            ctx.globalAlpha = 1
          }
        })
      }

      // Draw planets
      planetPositions.forEach(planet => {
        const angle = (planet.degree - 90) * (Math.PI / 180)
        const x = centerX + planetRadius * Math.cos(angle)
        const y = centerY + planetRadius * Math.sin(angle)

        // Planet glow effect
        if (planet.name === hoveredPlanet) {
          const gradient = ctx.createRadialGradient(x, y, 0, x, y, 20)
          gradient.addColorStop(0, PLANET_COLORS[planet.name] + "40")
          gradient.addColorStop(1, PLANET_COLORS[planet.name] + "00")
          ctx.fillStyle = gradient
          ctx.beginPath()
          ctx.arc(x, y, 20, 0, 2 * Math.PI)
          ctx.fill()
        }

        // Planet circle
        ctx.beginPath()
        ctx.arc(x, y, 8, 0, 2 * Math.PI)
        ctx.fillStyle = PLANET_COLORS[planet.name] || "#fff"
        ctx.fill()
        ctx.strokeStyle = "#000"
        ctx.lineWidth = 1
        ctx.stroke()

        // Planet symbol
        ctx.font = "14px sans-serif"
        ctx.fillStyle = "#000"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(planet.symbol, x, y)

        // Retrograde indicator
        if (planet.retrograde) {
          ctx.font = "10px sans-serif"
          ctx.fillStyle = "#ff0000"
          ctx.fillText("R", x + 10, y - 10)
        }
      })
    }

    drawNatalChart()
  }, [planetPositions, aspects, hoveredPlanet, size, showAspects])

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = size / 2
    const centerY = size / 2
    const planetRadius = (size / 2 - 30) * 0.85

    // Check if click is near any planet
    planetPositions.forEach(planet => {
      const angle = (planet.degree - 90) * (Math.PI / 180)
      const px = centerX + planetRadius * Math.cos(angle)
      const py = centerY + planetRadius * Math.sin(angle)
      
      const distance = Math.sqrt((x - px) ** 2 + (y - py) ** 2)
      if (distance < 15) {
        setHoveredPlanet(planet.name === hoveredPlanet ? null : planet.name)
      }
    })
  }

  return (
    <div className="relative">
      <div className="relative inline-block">
        <AstroChartBase 
          size={size} 
          showHouses={true}
          showZodiacSymbols={true}
          animated={false}
          glowEffect={true}
        />
        <canvas
          ref={canvasRef}
          width={size}
          height={size}
          className="absolute top-0 left-0 cursor-pointer"
          onClick={handleCanvasClick}
        />
      </div>

      {showPlanetInfo && (
        <div className="mt-6 grid grid-cols-2 gap-4">
          <div>
            <h3 className="text-[#a3ff12] font-bold mb-3">Planetary Positions</h3>
            <div className="space-y-2">
              {planetPositions.map(planet => (
                <div 
                  key={planet.name}
                  className={`flex items-center justify-between p-2 rounded border ${
                    planet.name === hoveredPlanet 
                      ? "border-[#a3ff12] bg-[#a3ff12]/10" 
                      : "border-gray-700 bg-black/30"
                  } cursor-pointer transition-all`}
                  onClick={() => setHoveredPlanet(planet.name === hoveredPlanet ? null : planet.name)}
                >
                  <div className="flex items-center space-x-2">
                    <span className="text-xl" style={{ color: PLANET_COLORS[planet.name] }}>
                      {planet.symbol}
                    </span>
                    <span className="text-sm text-gray-300">{planet.name}</span>
                    {planet.retrograde && <span className="text-xs text-red-500">R</span>}
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-purple-400">{planet.zodiacSign}</div>
                    <div className="text-xs text-gray-500">{planet.degree.toFixed(1)}°</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {showAspects && (
            <div>
              <h3 className="text-purple-400 font-bold mb-3">Major Aspects</h3>
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {aspects.filter(a => a.strength === "exact" || a.strength === "strong").map((aspect, idx) => (
                  <div 
                    key={idx}
                    className="flex items-center justify-between p-2 rounded border border-gray-700 bg-black/30"
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-sm" style={{ color: PLANET_COLORS[aspect.planet1] }}>
                        {planetPositions.find(p => p.name === aspect.planet1)?.symbol}
                      </span>
                      <span className="text-xs" style={{ color: ASPECT_COLORS[aspect.type] }}>
                        {aspect.type}
                      </span>
                      <span className="text-sm" style={{ color: PLANET_COLORS[aspect.planet2] }}>
                        {planetPositions.find(p => p.name === aspect.planet2)?.symbol}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-400">Orb: {aspect.orb.toFixed(1)}°</div>
                      <div className="text-xs" style={{ color: ASPECT_COLORS[aspect.type] }}>
                        {aspect.strength}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}