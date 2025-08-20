"use client"

import { useEffect, useRef, useState } from "react"

interface AstroChartBaseProps {
  size?: number
  showHouses?: boolean
  showZodiacSymbols?: boolean
  animated?: boolean
  glowEffect?: boolean
}

const ZODIAC_SIGNS = [
  { symbol: "♈", name: "Aries", degree: 0, color: "#FF6B6B", element: "Fire" },
  { symbol: "♉", name: "Taurus", degree: 30, color: "#4ECDC4", element: "Earth" },
  { symbol: "♊", name: "Gemini", degree: 60, color: "#FFE66D", element: "Air" },
  { symbol: "♋", name: "Cancer", degree: 90, color: "#95E1D3", element: "Water" },
  { symbol: "♌", name: "Leo", degree: 120, color: "#FFA502", element: "Fire" },
  { symbol: "♍", name: "Virgo", degree: 150, color: "#6C5CE7", element: "Earth" },
  { symbol: "♎", name: "Libra", degree: 180, color: "#74B9FF", element: "Air" },
  { symbol: "♏", name: "Scorpio", degree: 210, color: "#EE5A6F", element: "Water" },
  { symbol: "♐", name: "Sagittarius", degree: 240, color: "#F368E0", element: "Fire" },
  { symbol: "♑", name: "Capricorn", degree: 270, color: "#48DBFB", element: "Earth" },
  { symbol: "♒", name: "Aquarius", degree: 300, color: "#0ABDE3", element: "Air" },
  { symbol: "♓", name: "Pisces", degree: 330, color: "#C56CF0", element: "Water" }
]

export default function AstroChartBase({
  size = 400,
  showHouses = true,
  showZodiacSymbols = true,
  animated = true,
  glowEffect = true
}: AstroChartBaseProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rotationRef = useRef(0)
  const animationFrameRef = useRef<number>()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const centerX = size / 2
    const centerY = size / 2
    const outerRadius = size / 2 - 20
    const innerRadius = outerRadius * 0.7
    const zodiacRadius = outerRadius * 0.85

    const drawChart = () => {
      const rotation = rotationRef.current
      
      ctx.clearRect(0, 0, size, size)

      // Dark background
      ctx.fillStyle = "#0a0a0a"
      ctx.fillRect(0, 0, size, size)

      // Background gradient overlay
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, outerRadius)
      gradient.addColorStop(0, "rgba(163, 255, 18, 0.05)")
      gradient.addColorStop(0.5, "rgba(168, 85, 247, 0.03)")
      gradient.addColorStop(1, "rgba(10, 10, 10, 0.8)")
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, size, size)

      // Draw zodiac segments with colors
      for (let i = 0; i < 12; i++) {
        const startAngle = (i * 30 - 90 + rotation) * (Math.PI / 180)
        const endAngle = ((i + 1) * 30 - 90 + rotation) * (Math.PI / 180)
        const sign = ZODIAC_SIGNS[i]
        
        // Fill segment with gradient
        ctx.beginPath()
        ctx.moveTo(centerX, centerY)
        ctx.arc(centerX, centerY, outerRadius, startAngle, endAngle)
        ctx.closePath()
        
        const segmentGradient = ctx.createRadialGradient(centerX, centerY, innerRadius, centerX, centerY, outerRadius)
        segmentGradient.addColorStop(0, "rgba(10, 10, 10, 0.9)")
        segmentGradient.addColorStop(0.7, sign.color + "10")
        segmentGradient.addColorStop(1, sign.color + "20")
        ctx.fillStyle = segmentGradient
        ctx.fill()
      }

      // Outer circle with glow
      if (glowEffect) {
        ctx.shadowBlur = 30
        ctx.shadowColor = "#a3ff12"
      }
      ctx.beginPath()
      ctx.arc(centerX, centerY, outerRadius, 0, 2 * Math.PI)
      ctx.strokeStyle = "#a3ff12"
      ctx.lineWidth = 3
      ctx.stroke()
      ctx.shadowBlur = 0

      // Inner circle
      ctx.beginPath()
      ctx.arc(centerX, centerY, innerRadius, 0, 2 * Math.PI)
      ctx.strokeStyle = "#a3ff12"
      ctx.lineWidth = 2
      ctx.stroke()

      // Middle decorative circle
      const middleRadius = (outerRadius + innerRadius) / 2
      ctx.beginPath()
      ctx.arc(centerX, centerY, middleRadius, 0, 2 * Math.PI)
      ctx.strokeStyle = "rgba(163, 255, 18, 0.2)"
      ctx.lineWidth = 1
      ctx.setLineDash([10, 5])
      ctx.stroke()
      ctx.setLineDash([])

      // Draw zodiac divisions and symbols
      for (let i = 0; i < 12; i++) {
        const angle = (i * 30 - 90 + rotation) * (Math.PI / 180)
        const sign = ZODIAC_SIGNS[i]
        
        // Division lines
        ctx.beginPath()
        ctx.moveTo(
          centerX + innerRadius * Math.cos(angle),
          centerY + innerRadius * Math.sin(angle)
        )
        ctx.lineTo(
          centerX + outerRadius * Math.cos(angle),
          centerY + outerRadius * Math.sin(angle)
        )
        ctx.strokeStyle = i % 3 === 0 ? "#a3ff12" : sign.color + "60"
        ctx.lineWidth = i % 3 === 0 ? 2 : 1
        ctx.stroke()

        // Draw zodiac symbols
        if (showZodiacSymbols) {
          const symbolAngle = ((i * 30 + 15) - 90 + rotation) * (Math.PI / 180)
          const symbolX = centerX + zodiacRadius * Math.cos(symbolAngle)
          const symbolY = centerY + zodiacRadius * Math.sin(symbolAngle)

          // Symbol background circle
          ctx.beginPath()
          ctx.arc(symbolX, symbolY, 18, 0, 2 * Math.PI)
          ctx.fillStyle = "rgba(10, 10, 10, 0.8)"
          ctx.fill()
          ctx.strokeStyle = sign.color
          ctx.lineWidth = 1
          ctx.stroke()

          // Symbol text
          ctx.save()
          ctx.translate(symbolX, symbolY)
          ctx.font = "bold 20px sans-serif"
          ctx.fillStyle = sign.color
          ctx.textAlign = "center"
          ctx.textBaseline = "middle"
          ctx.fillText(sign.symbol, 0, 0)
          ctx.restore()

          // Sign name
          const nameRadius = outerRadius - 15
          const nameX = centerX + nameRadius * Math.cos(symbolAngle)
          const nameY = centerY + nameRadius * Math.sin(symbolAngle)
          
          ctx.save()
          ctx.translate(nameX, nameY)
          ctx.rotate(symbolAngle + Math.PI / 2)
          ctx.font = "9px sans-serif"
          ctx.fillStyle = sign.color + "80"
          ctx.textAlign = "center"
          ctx.textBaseline = "middle"
          ctx.fillText(sign.name.toUpperCase(), 0, 0)
          ctx.restore()
        }
      }

      // Draw houses if enabled
      if (showHouses) {
        for (let i = 0; i < 12; i++) {
          const angle = (i * 30 - 90) * (Math.PI / 180)
          
          // House lines
          ctx.beginPath()
          ctx.moveTo(centerX, centerY)
          ctx.lineTo(
            centerX + innerRadius * Math.cos(angle),
            centerY + innerRadius * Math.sin(angle)
          )
          ctx.strokeStyle = "rgba(168, 85, 247, 0.3)"
          ctx.lineWidth = 1
          ctx.stroke()

          // House numbers with background
          const houseAngle = ((i * 30 + 15) - 90) * (Math.PI / 180)
          const houseRadius = innerRadius * 0.5
          const houseX = centerX + houseRadius * Math.cos(houseAngle)
          const houseY = centerY + houseRadius * Math.sin(houseAngle)

          // House number background
          ctx.beginPath()
          ctx.arc(houseX, houseY, 12, 0, 2 * Math.PI)
          ctx.fillStyle = "rgba(168, 85, 247, 0.1)"
          ctx.fill()
          
          // House number text
          ctx.font = "bold 14px sans-serif"
          ctx.fillStyle = "rgba(168, 85, 247, 0.8)"
          ctx.textAlign = "center"
          ctx.textBaseline = "middle"
          ctx.fillText(String(i + 1), houseX, houseY)
        }
      }

      // Center decorative elements
      ctx.beginPath()
      ctx.arc(centerX, centerY, 8, 0, 2 * Math.PI)
      ctx.fillStyle = "rgba(10, 10, 10, 0.9)"
      ctx.fill()
      ctx.strokeStyle = "#a3ff12"
      ctx.lineWidth = 2
      ctx.stroke()

      // Center point
      ctx.beginPath()
      ctx.arc(centerX, centerY, 3, 0, 2 * Math.PI)
      ctx.fillStyle = "#a3ff12"
      ctx.fill()

      // Add degree markers on outer edge
      ctx.font = "8px sans-serif"
      ctx.fillStyle = "rgba(163, 255, 18, 0.4)"
      for (let degree = 0; degree < 360; degree += 30) {
        const markerAngle = (degree - 90 + rotation) * (Math.PI / 180)
        const markerX = centerX + (outerRadius + 10) * Math.cos(markerAngle)
        const markerY = centerY + (outerRadius + 10) * Math.sin(markerAngle)
        
        ctx.save()
        ctx.translate(markerX, markerY)
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(degree + "°", 0, 0)
        ctx.restore()
      }
    }

    const animate = () => {
      drawChart()
      if (animated) {
        rotationRef.current = (rotationRef.current + 0.1) % 360
        animationFrameRef.current = requestAnimationFrame(animate)
      }
    }
    
    if (animated) {
      animate()
    } else {
      drawChart()
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [size, showHouses, showZodiacSymbols, animated, glowEffect])

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className="rounded-lg"
      style={{ maxWidth: "100%", height: "auto" }}
    />
  )
}