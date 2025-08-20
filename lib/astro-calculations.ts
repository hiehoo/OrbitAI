// Astronomical calculations for planetary positions
// Using simplified algorithms for demonstration purposes

export interface PlanetPosition {
  name: string
  symbol: string
  degree: number
  retrograde: boolean
  zodiacSign: string
  house: number
}

export interface AspectData {
  planet1: string
  planet2: string
  type: string
  degree: number
  orb: number
  strength: "exact" | "strong" | "moderate" | "weak"
}

const PLANETS = [
  { name: "Sun", symbol: "☉", color: "#FFD700" },
  { name: "Moon", symbol: "☽", color: "#C0C0C0" },
  { name: "Mercury", symbol: "☿", color: "#FFA500" },
  { name: "Venus", symbol: "♀", color: "#FFC0CB" },
  { name: "Mars", symbol: "♂", color: "#FF0000" },
  { name: "Jupiter", symbol: "♃", color: "#FFA500" },
  { name: "Saturn", symbol: "♄", color: "#8B4513" },
  { name: "Uranus", symbol: "♅", color: "#00CED1" },
  { name: "Neptune", symbol: "♆", color: "#4169E1" },
  { name: "Pluto", symbol: "♇", color: "#8B008B" }
]

const ZODIAC_SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"
]

const ASPECTS = [
  { name: "Conjunction", symbol: "☌", degree: 0, orb: 8, color: "#a3ff12" },
  { name: "Sextile", symbol: "⚹", degree: 60, orb: 6, color: "#00ff00" },
  { name: "Square", symbol: "□", degree: 90, orb: 8, color: "#ff0000" },
  { name: "Trine", symbol: "△", degree: 120, orb: 8, color: "#0000ff" },
  { name: "Opposition", symbol: "☍", degree: 180, orb: 8, color: "#ff00ff" }
]

// Calculate Julian Day Number
function getJulianDay(date: Date): number {
  const year = date.getUTCFullYear()
  const month = date.getUTCMonth() + 1
  const day = date.getUTCDate()
  const hour = date.getUTCHours()
  const minute = date.getUTCMinutes()
  const second = date.getUTCSeconds()

  const a = Math.floor((14 - month) / 12)
  const y = year + 4800 - a
  const m = month + 12 * a - 3

  let jdn = day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045
  jdn += (hour - 12) / 24 + minute / 1440 + second / 86400

  return jdn
}

// Simplified planetary position calculation
function calculatePlanetaryPosition(planet: string, date: Date): number {
  const jd = getJulianDay(date)
  const t = (jd - 2451545.0) / 36525 // Julian centuries from J2000.0

  // Simplified mean longitude calculations (not astronomically accurate)
  // These are approximations for demonstration purposes
  const positions: { [key: string]: number } = {
    Sun: (280.460 + 0.9856474 * (jd - 2451545.0)) % 360,
    Moon: (218.316 + 13.176396 * (jd - 2451545.0)) % 360,
    Mercury: (252.251 + 4.092377 * (jd - 2451545.0)) % 360,
    Venus: (181.979 + 1.602130 * (jd - 2451545.0)) % 360,
    Mars: (355.433 + 0.524071 * (jd - 2451545.0)) % 360,
    Jupiter: (34.351 + 0.083056 * (jd - 2451545.0)) % 360,
    Saturn: (50.077 + 0.033371 * (jd - 2451545.0)) % 360,
    Uranus: (314.055 + 0.011769 * (jd - 2451545.0)) % 360,
    Neptune: (304.348 + 0.006020 * (jd - 2451545.0)) % 360,
    Pluto: (238.929 + 0.003968 * (jd - 2451545.0)) % 360
  }

  let position = positions[planet] || 0
  if (position < 0) position += 360

  return position
}

// Check if planet is retrograde (simplified)
function isRetrograde(planet: string, date: Date): boolean {
  if (planet === "Sun" || planet === "Moon") return false

  // Simplified retrograde detection based on apparent motion
  const today = calculatePlanetaryPosition(planet, date)
  const tomorrow = calculatePlanetaryPosition(planet, new Date(date.getTime() + 86400000))
  
  // Check if planet appears to move backward
  let diff = tomorrow - today
  if (diff > 180) diff -= 360
  if (diff < -180) diff += 360
  
  return diff < 0
}

// Get zodiac sign from degree
function getZodiacSign(degree: number): string {
  const index = Math.floor(degree / 30)
  return ZODIAC_SIGNS[index]
}

// Get house from degree (using equal house system)
function getHouse(degree: number, ascendant: number = 0): number {
  const houseDegree = (degree - ascendant + 360) % 360
  return Math.floor(houseDegree / 30) + 1
}

// Calculate current planetary positions
export function getCurrentPlanetaryPositions(date: Date = new Date(), ascendant: number = 0): PlanetPosition[] {
  return PLANETS.map(planet => {
    const degree = calculatePlanetaryPosition(planet.name, date)
    return {
      name: planet.name,
      symbol: planet.symbol,
      degree: degree,
      retrograde: isRetrograde(planet.name, date),
      zodiacSign: getZodiacSign(degree),
      house: getHouse(degree, ascendant)
    }
  })
}

// Calculate aspects between planets
export function calculateAspects(positions: PlanetPosition[]): AspectData[] {
  const aspects: AspectData[] = []

  for (let i = 0; i < positions.length - 1; i++) {
    for (let j = i + 1; j < positions.length; j++) {
      const planet1 = positions[i]
      const planet2 = positions[j]
      
      let diff = Math.abs(planet1.degree - planet2.degree)
      if (diff > 180) diff = 360 - diff

      for (const aspect of ASPECTS) {
        const orb = Math.abs(diff - aspect.degree)
        if (orb <= aspect.orb) {
          let strength: "exact" | "strong" | "moderate" | "weak"
          if (orb <= 1) strength = "exact"
          else if (orb <= 3) strength = "strong"
          else if (orb <= 5) strength = "moderate"
          else strength = "weak"

          aspects.push({
            planet1: planet1.name,
            planet2: planet2.name,
            type: aspect.name,
            degree: aspect.degree,
            orb: orb,
            strength: strength
          })
        }
      }
    }
  }

  return aspects
}

// Calculate moon phase
export function getMoonPhase(date: Date = new Date()): {
  phase: string
  illumination: number
  emoji: string
} {
  const jd = getJulianDay(date)
  const newMoon = 2451549.5 // Known new moon date
  const synodicMonth = 29.53059 // Average lunar cycle

  const daysSinceNew = (jd - newMoon) % synodicMonth
  const phase = daysSinceNew / synodicMonth

  let phaseName: string
  let emoji: string

  if (phase < 0.0625 || phase >= 0.9375) {
    phaseName = "New Moon"
    emoji = "🌑"
  } else if (phase < 0.1875) {
    phaseName = "Waxing Crescent"
    emoji = "🌒"
  } else if (phase < 0.3125) {
    phaseName = "First Quarter"
    emoji = "🌓"
  } else if (phase < 0.4375) {
    phaseName = "Waxing Gibbous"
    emoji = "🌔"
  } else if (phase < 0.5625) {
    phaseName = "Full Moon"
    emoji = "🌕"
  } else if (phase < 0.6875) {
    phaseName = "Waning Gibbous"
    emoji = "🌖"
  } else if (phase < 0.8125) {
    phaseName = "Last Quarter"
    emoji = "🌗"
  } else {
    phaseName = "Waning Crescent"
    emoji = "🌘"
  }

  return {
    phase: phaseName,
    illumination: Math.abs(Math.cos(phase * 2 * Math.PI)),
    emoji: emoji
  }
}

// Check for Mercury retrograde
export function isMercuryRetrograde(date: Date = new Date()): boolean {
  const positions = getCurrentPlanetaryPositions(date)
  const mercury = positions.find(p => p.name === "Mercury")
  return mercury?.retrograde || false
}

// Get dominant planetary energy
export function getDominantEnergy(positions: PlanetPosition[]): {
  planet: string
  energy: string
  influence: string
} {
  // Simplified calculation based on angular positions
  // Planets near angles (0, 90, 180, 270) have stronger influence
  let maxInfluence = 0
  let dominant = positions[0]

  for (const planet of positions) {
    const angleStrength = Math.max(
      Math.cos(planet.degree * Math.PI / 180),
      Math.sin(planet.degree * Math.PI / 180)
    )
    if (angleStrength > maxInfluence) {
      maxInfluence = angleStrength
      dominant = planet
    }
  }

  const energyMap: { [key: string]: { energy: string, influence: string } } = {
    Sun: { energy: "Vitality", influence: "Leadership and confidence" },
    Moon: { energy: "Emotion", influence: "Intuition and sentiment" },
    Mercury: { energy: "Communication", influence: "Analysis and information" },
    Venus: { energy: "Harmony", influence: "Value and relationships" },
    Mars: { energy: "Action", influence: "Momentum and aggression" },
    Jupiter: { energy: "Expansion", influence: "Growth and optimism" },
    Saturn: { energy: "Structure", influence: "Discipline and limitation" },
    Uranus: { energy: "Innovation", influence: "Disruption and breakthrough" },
    Neptune: { energy: "Intuition", influence: "Dreams and illusion" },
    Pluto: { energy: "Transformation", influence: "Power and rebirth" }
  }

  return {
    planet: dominant.name,
    energy: energyMap[dominant.name]?.energy || "Unknown",
    influence: energyMap[dominant.name]?.influence || "Unknown"
  }
}

// Crypto correlation based on planetary positions
export function getCryptoCorrelation(positions: PlanetPosition[]): {
  bullish: number
  bearish: number
  volatility: number
  recommendation: string
} {
  let bullish = 50
  let bearish = 50
  let volatility = 50

  // Check for beneficial aspects
  const aspects = calculateAspects(positions)
  
  for (const aspect of aspects) {
    if (aspect.type === "Trine" || aspect.type === "Sextile") {
      bullish += 5 * (aspect.strength === "exact" ? 2 : 1)
    } else if (aspect.type === "Square" || aspect.type === "Opposition") {
      bearish += 5 * (aspect.strength === "exact" ? 2 : 1)
      volatility += 10
    }
  }

  // Mercury retrograde increases volatility
  if (isMercuryRetrograde()) {
    volatility += 20
    bearish += 10
  }

  // Moon phase influence
  const moonPhase = getMoonPhase()
  if (moonPhase.phase === "Full Moon" || moonPhase.phase === "New Moon") {
    volatility += 15
  }

  // Normalize values
  bullish = Math.min(100, bullish)
  bearish = Math.min(100, bearish)
  volatility = Math.min(100, volatility)

  let recommendation = "NEUTRAL"
  if (bullish > bearish + 20) recommendation = "STRONG BUY"
  else if (bullish > bearish + 10) recommendation = "BUY"
  else if (bearish > bullish + 20) recommendation = "STRONG SELL"
  else if (bearish > bullish + 10) recommendation = "SELL"
  else if (volatility > 70) recommendation = "CAUTION"

  return {
    bullish,
    bearish,
    volatility,
    recommendation
  }
}