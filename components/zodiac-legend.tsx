"use client"

interface ZodiacLegendProps {
  orientation?: "horizontal" | "vertical"
}

const ZODIAC_INFO = [
  { symbol: "♈", name: "Aries", dates: "Mar 21 - Apr 19", element: "Fire", color: "#FF6B6B", ruling: "Mars" },
  { symbol: "♉", name: "Taurus", dates: "Apr 20 - May 20", element: "Earth", color: "#4ECDC4", ruling: "Venus" },
  { symbol: "♊", name: "Gemini", dates: "May 21 - Jun 20", element: "Air", color: "#FFE66D", ruling: "Mercury" },
  { symbol: "♋", name: "Cancer", dates: "Jun 21 - Jul 22", element: "Water", color: "#95E1D3", ruling: "Moon" },
  { symbol: "♌", name: "Leo", dates: "Jul 23 - Aug 22", element: "Fire", color: "#FFA502", ruling: "Sun" },
  { symbol: "♍", name: "Virgo", dates: "Aug 23 - Sep 22", element: "Earth", color: "#6C5CE7", ruling: "Mercury" },
  { symbol: "♎", name: "Libra", dates: "Sep 23 - Oct 22", element: "Air", color: "#74B9FF", ruling: "Venus" },
  { symbol: "♏", name: "Scorpio", dates: "Oct 23 - Nov 21", element: "Water", color: "#EE5A6F", ruling: "Pluto" },
  { symbol: "♐", name: "Sagittarius", dates: "Nov 22 - Dec 21", element: "Fire", color: "#F368E0", ruling: "Jupiter" },
  { symbol: "♑", name: "Capricorn", dates: "Dec 22 - Jan 19", element: "Earth", color: "#48DBFB", ruling: "Saturn" },
  { symbol: "♒", name: "Aquarius", dates: "Jan 20 - Feb 18", element: "Air", color: "#0ABDE3", ruling: "Uranus" },
  { symbol: "♓", name: "Pisces", dates: "Feb 19 - Mar 20", element: "Water", color: "#C56CF0", ruling: "Neptune" }
]

const ELEMENT_COLORS = {
  Fire: "#FF6B6B",
  Earth: "#4ECDC4",
  Air: "#FFE66D",
  Water: "#95E1D3"
}

export default function ZodiacLegend({ orientation = "horizontal" }: ZodiacLegendProps) {
  return (
    <div className="bg-black/50 border border-[#a3ff12]/30 rounded-lg p-4">
      <h3 className="text-[#a3ff12] font-bold text-lg mb-4">Zodiac Signs Reference</h3>
      
      {/* Element Legend */}
      <div className="flex items-center justify-center space-x-6 mb-4">
        {Object.entries(ELEMENT_COLORS).map(([element, color]) => (
          <div key={element} className="flex items-center space-x-2">
            <div 
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: color }}
            />
            <span className="text-xs text-gray-400">{element}</span>
          </div>
        ))}
      </div>

      {/* Zodiac Grid */}
      <div className={`grid gap-2 ${
        orientation === "horizontal" 
          ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-4" 
          : "grid-cols-1 md:grid-cols-2"
      }`}>
        {ZODIAC_INFO.map((sign) => (
          <div 
            key={sign.name}
            className="bg-gray-900/50 rounded-lg p-3 border border-gray-700 hover:border-[#a3ff12]/50 transition-all cursor-pointer group"
          >
            <div className="flex items-center space-x-3">
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center text-xl font-bold"
                style={{ 
                  backgroundColor: sign.color + "20",
                  color: sign.color,
                  border: `2px solid ${sign.color}`
                }}
              >
                {sign.symbol}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-white font-semibold text-sm">{sign.name}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-400">
                    {sign.element}
                  </span>
                </div>
                <div className="text-xs text-gray-500 mt-0.5">{sign.dates}</div>
                <div className="text-xs text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  Ruled by {sign.ruling}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}