"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState, useRef } from "react"

export default function OrbitAILanding() {
  const [scrollPosition, setScrollPosition] = useState(0)
  const [isLoaded, setIsLoaded] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Enhanced particle animation with orbit theme
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const particles: {
      x: number
      y: number
      size: number
      speedX: number
      speedY: number
      color: string
      alpha: number
      pulse?: number
    }[] = []

    const createParticles = () => {
      // Create star-like particles
      for (let i = 0; i < 80; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 3 + 0.5,
          speedX: Math.random() * 0.3 - 0.15,
          speedY: Math.random() * 0.3 - 0.15,
          color: Math.random() > 0.5 ? "#a3ff12" : "#ffffff",
          alpha: Math.random() * 0.8 + 0.2,
          pulse: Math.random() * Math.PI * 2,
        })
      }
    }

    const animateParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        
        // Add pulsing effect
        if (p.pulse !== undefined) {
          p.pulse += 0.05
          const pulseFactor = 1 + Math.sin(p.pulse) * 0.3
          const currentSize = p.size * pulseFactor
          
          ctx.beginPath()
          ctx.arc(p.x, p.y, currentSize, 0, Math.PI * 2)
          
          // Add glow effect
          const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, currentSize * 2)
          gradient.addColorStop(0, p.color + "ff")
          gradient.addColorStop(0.5, p.color + "40")
          gradient.addColorStop(1, p.color + "00")
          ctx.fillStyle = gradient
          ctx.fill()
        }

        p.x += p.speedX
        p.y += p.speedY

        // Wrap around edges
        if (p.x > canvas.width) p.x = 0
        if (p.x < 0) p.x = canvas.width
        if (p.y > canvas.height) p.y = 0
        if (p.y < 0) p.y = canvas.height
      }

      requestAnimationFrame(animateParticles)
    }

    createParticles()
    animateParticles()

    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    window.addEventListener("resize", handleResize)

    return () => {
      window.removeEventListener("resize", handleResize)
    }
  }, [])

  // Page load animation
  useEffect(() => {
    setIsLoaded(true)
  }, [])

  // Scroll position tracking
  useEffect(() => {
    const handleScroll = () => {
      const position = window.scrollY
      setScrollPosition(position)
    }

    window.addEventListener("scroll", handleScroll)
    return () => {
      window.removeEventListener("scroll", handleScroll)
    }
  }, [])

  return (
    <div className="min-h-screen bg-[#0a0a0a] relative overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/background.png"
          alt="Orbit background"
          fill
          className="object-cover opacity-30"
          quality={50}
          priority
          sizes="100vw"
        />
      </div>

      {/* Orbit particle canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 z-10 opacity-60 pointer-events-none" />

      {/* Orbit gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/30 via-transparent to-blue-900/30 pointer-events-none z-20"></div>

      {/* Green glow border effect */}
      <div className="absolute inset-0 border-[1px] border-[#a3ff12] shadow-[0_0_30px_#a3ff12] m-8 pointer-events-none"></div>

      {/* Corner brackets with orbit enhancement */}
      <div className="absolute top-6 left-6 w-16 h-16 border-t-2 border-l-2 border-[#a3ff12] shadow-[0_0_15px_#a3ff12] pointer-events-none"></div>
      <div className="absolute top-6 right-6 w-16 h-16 border-t-2 border-r-2 border-[#a3ff12] shadow-[0_0_15px_#a3ff12] pointer-events-none"></div>
      <div className="absolute bottom-6 left-6 w-16 h-16 border-b-2 border-l-2 border-[#a3ff12] shadow-[0_0_15px_#a3ff12] pointer-events-none"></div>
      <div className="absolute bottom-6 right-6 w-16 h-16 border-b-2 border-r-2 border-[#a3ff12] shadow-[0_0_15px_#a3ff12] pointer-events-none"></div>

      {/* Content container */}
      <div className="relative z-10 max-w-7xl mx-auto px-8 py-6">
        {/* Navigation positioned at the top */}
        <nav
          className={`hidden md:flex justify-end mb-8 transform transition-all duration-1000 ${isLoaded ? "translate-y-0 opacity-100" : "-translate-y-20 opacity-0"}`}
        >
          <ul className="flex space-x-1">
            {[
              { name: "DASHBOARD", href: "/dashboard" },
              { name: "AI SIGNALS", href: "#" },
              { name: "LUNA CHAT", href: "/luna-chat" },
              { name: "ASTRO CHARTS", href: "/astro-charts" },
              { name: "COMMUNITY", href: "#" }
            ].map((item, index) => (
              <li key={item.name} className="transition-all duration-500" style={{ transitionDelay: `${index * 100}ms` }}>
                <Link
                  href={item.href}
                  className="px-4 py-2 text-xs bg-gradient-to-r from-[#a3ff12] to-[#8bc34a] text-black font-semibold hover:from-[#8bc34a] hover:to-[#a3ff12] transition-all relative overflow-hidden group"
                  style={{
                    clipPath: "polygon(0 0, 100% 0, 95% 100%, 5% 100%)",
                  }}
                >
                  <span className="relative z-10">{item.name}</span>
                  <span className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity"></span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Logo positioned lower */}
        <header className="flex justify-between items-center mt-8">
          <div
            className={`flex items-center transform transition-all duration-1000 ${isLoaded ? "translate-x-0 opacity-100" : "-translate-x-20 opacity-0"}`}
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#a3ff12] to-purple-500 flex items-center justify-center mr-3 animate-pulse relative">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#a3ff12] to-purple-500 blur-md"></div>
              <div className="w-5 h-5 rounded-full border-2 border-black relative z-10"></div>
            </div>
            <span className="text-[#a3ff12] font-bold text-xl relative">
              ORBIT AI
              <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[#a3ff12] grow-underline"></span>
            </span>
          </div>

          <div className="hidden md:block"></div>
        </header>

        {/* Main content */}
        <main className="grid md:grid-cols-2 gap-8 mt-16">
          <div
            className={`flex flex-col justify-center transform transition-all duration-1000 delay-300 ${isLoaded ? "translate-x-0 opacity-100" : "-translate-x-20 opacity-0"}`}
          >
            <h1 className="text-[#a3ff12] font-extrabold text-5xl md:text-6xl leading-none tracking-tighter">
              <div className="overflow-hidden">
                <div className="transform transition-transform duration-1000" style={{ transitionDelay: "300ms" }}>
                  WHERE ANCIENT
                </div>
              </div>
              <div className="overflow-hidden">
                <div className="transform transition-transform duration-1000 bg-gradient-to-r from-[#a3ff12] to-purple-400 bg-clip-text text-transparent" style={{ transitionDelay: "500ms" }}>
                  WISDOM MEETS
                </div>
              </div>
              <div className="overflow-hidden">
                <div className="transform transition-transform duration-1000" style={{ transitionDelay: "700ms" }}>
                  ALGORITHMIC
                </div>
              </div>
              <div className="overflow-hidden">
                <div className="transform transition-transform duration-1000 text-purple-400" style={{ transitionDelay: "900ms" }}>
                  TRADING
                </div>
              </div>
            </h1>

            <p
              className="text-gray-300 mt-8 text-sm leading-relaxed max-w-md transform transition-all duration-1000"
              style={{ transitionDelay: "1100ms" }}
            >
              HARNESS THE POWER OF AI-DRIVEN ASTROLOGICAL ANALYSIS FOR CRYPTOCURRENCY TRADING. 
              LUNA AI INTERPRETS CELESTIAL PATTERNS TO PROVIDE UNIQUE MARKET INSIGHTS THAT 
              TRADITIONAL TECHNICAL ANALYSIS ALONE CANNOT REVEAL.
            </p>

            <div
              className="flex space-x-4 mt-8 transform transition-all duration-1000"
              style={{ transitionDelay: "1300ms" }}
            >
              <Link href="/luna-chat">
                <button
                  className="px-8 py-3 bg-gradient-to-r from-[#a3ff12] to-purple-500 text-black font-bold hover:from-purple-500 hover:to-[#a3ff12] transition-all relative group overflow-hidden"
                  style={{
                    clipPath: "polygon(0 0, 100% 0, 90% 100%, 10% 100%)",
                  }}
                >
                  <span className="relative z-10">CHAT WITH LUNA AI</span>
                  <span className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity"></span>
                  <span className="absolute bottom-0 left-0 w-full h-1 bg-black transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></span>
                </button>
              </Link>
              <Link href="/dashboard">
                <button
                  className="px-8 py-3 border border-[#a3ff12] text-[#a3ff12] font-bold hover:bg-[#a3ff12] hover:bg-opacity-10 transition-all relative group overflow-hidden"
                  style={{
                    clipPath: "polygon(10% 0, 90% 0, 100% 100%, 0% 100%)",
                  }}
                >
                  <span className="relative z-10">START TRADING</span>
                  <span className="absolute inset-0 bg-[#a3ff12] opacity-0 group-hover:opacity-10 transition-opacity"></span>
                  <span className="absolute bottom-0 left-0 w-full h-[1px] bg-[#a3ff12] transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></span>
                </button>
              </Link>
            </div>

            {/* Feature badges */}
            <div
              className="flex flex-wrap gap-3 mt-8 transform transition-all duration-1000"
              style={{ transitionDelay: "1500ms" }}
            >
              {["AI Predictions", "Astro Signals", "Risk Management", "24/7 Support"].map((feature, index) => (
                <span
                  key={feature}
                  className="px-3 py-1 text-xs border border-purple-500/50 text-purple-300 rounded-full backdrop-blur-sm"
                  style={{ animationDelay: `${1500 + index * 100}ms` }}
                >
                  {feature}
                </span>
              ))}
            </div>
          </div>

          <div
            className={`relative transform transition-all duration-1000 delay-500 ${isLoaded ? "translate-x-0 opacity-100" : "translate-x-20 opacity-0"}`}
            style={{ transitionDelay: "500ms" }}
          >
            {/* Image Carousel */}
            <div className="relative w-full h-[500px] overflow-hidden rounded-lg border-2 border-[#a3ff12] shadow-[0_0_30px_#a3ff12]">
              <div className="flex animate-carousel h-full">
                {[1, 2, 3, 4].map((num) => (
                  <div key={num} className="min-w-full h-full relative">
                    <Image
                      src={`/${num}.png`}
                      alt={`Orbit Trading Visualization ${num}`}
                      fill
                      className="object-cover"
                      priority={num === 1}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                    <div className="absolute bottom-4 left-4 right-4">
                      <h3 className="text-[#a3ff12] font-bold text-xl mb-2">
                        {num === 1 && "AI-Powered Analysis"}
                        {num === 2 && "Astrological Indicators"}
                        {num === 3 && "Real-Time Signals"}
                        {num === 4 && "Risk Management"}
                      </h3>
                      <p className="text-gray-300 text-sm">
                        {num === 1 && "Advanced algorithms analyze market patterns 24/7"}
                        {num === 2 && "Celestial events correlated with price movements"}
                        {num === 3 && "Instant notifications for orbit trading opportunities"}
                        {num === 4 && "Protect your portfolio with planetary cycle insights"}
                      </p>
                    </div>
                  </div>
                ))}
                {/* Duplicate first image for seamless loop */}
                <div className="min-w-full h-full relative">
                  <Image
                    src="/1.png"
                    alt="Orbit Trading Visualization 1"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                </div>
              </div>

              {/* Carousel indicators */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                {[1, 2, 3, 4].map((num) => (
                  <div
                    key={num}
                    className="w-2 h-2 rounded-full bg-[#a3ff12] opacity-50 animate-pulse"
                    style={{ animationDelay: `${(num - 1) * 4}s` }}
                  ></div>
                ))}
              </div>
            </div>

            {/* Tech lines */}
            <div className="absolute -top-4 -right-4 w-20 h-20 border-t-2 border-r-2 border-[#a3ff12] opacity-50"></div>
            <div className="absolute -bottom-4 -left-4 w-20 h-20 border-b-2 border-l-2 border-[#a3ff12] opacity-50"></div>
          </div>
        </main>

        {/* Feature sections */}
        <section className="mt-24 grid md:grid-cols-3 gap-8">
          {[
            {
              title: "Luna AI Assistant",
              description: "Natural language trading insights powered by celestial wisdom",
              href: "/luna-chat",
            },
            {
              title: "Orbit Signals",
              description: "AI-generated trading signals based on astrological patterns",
              href: "#",
            },
            {
              title: "Risk Oracle",
              description: "Advanced risk management with planetary cycle analysis",
              href: "#",
            },
          ].map((feature, index) => (
            <Link
              key={feature.title}
              href={feature.href}
              className={`block border border-[#a3ff12]/30 bg-black/50 backdrop-blur-sm p-6 relative group hover:border-[#a3ff12] transition-all duration-300 transform cursor-pointer ${
                isLoaded ? "translate-y-0 opacity-100" : "translate-y-20 opacity-0"
              }`}
              style={{ 
                transitionDelay: `${1700 + index * 200}ms`,
                clipPath: "polygon(0 0, 100% 0, 100% calc(100% - 20px), calc(100% - 20px) 100%, 0 100%)",
              }}
            >
              <div className="absolute top-0 right-0 w-0 h-0 border-t-[20px] border-t-transparent border-r-[20px] border-r-[#a3ff12]/30 group-hover:border-r-[#a3ff12] transition-colors"></div>
              <h3 className="text-[#a3ff12] font-bold text-xl mb-3">{feature.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
              {feature.href === "/luna-chat" && (
                <div className="mt-4 text-xs text-[#a3ff12] opacity-0 group-hover:opacity-100 transition-opacity">
                  Click to chat →
                </div>
              )}
            </Link>
          ))}
        </section>

        {/* Detailed Feature Sections */}
        
        {/* AI-Powered Analysis Section */}
        <section className="mt-32 relative">
          <div className="absolute -left-8 top-0 w-1 h-full bg-gradient-to-b from-[#a3ff12] to-transparent opacity-50"></div>
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className={`transform transition-all duration-1000 ${isLoaded ? "translate-x-0 opacity-100" : "-translate-x-20 opacity-0"}`}>
              <h2 className="text-4xl font-bold text-[#a3ff12] mb-2">AI-POWERED ANALYSIS</h2>
              <h3 className="text-2xl text-purple-400 mb-6">Neural Networks Meet Market Dynamics</h3>
              <p className="text-gray-300 mb-8 leading-relaxed">
                Our advanced AI algorithms process millions of data points per second, combining traditional technical indicators 
                with celestial event correlations. The system learns from historical patterns where planetary movements coincided 
                with significant market shifts.
              </p>
              <div className="space-y-4">
                {[
                  { title: "Pattern Recognition", desc: "Identifies complex multi-dimensional patterns invisible to human traders" },
                  { title: "Predictive Modeling", desc: "Forecasts price movements with 76% accuracy using hybrid indicators" },
                  { title: "Sentiment Analysis", desc: "Analyzes social media and news sentiment aligned with orbital cycles" },
                  { title: "Risk Assessment", desc: "Calculates optimal position sizes based on planetary volatility index" }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-[#a3ff12] rounded-full mt-2 flex-shrink-0"></div>
                    <div>
                      <h4 className="text-[#a3ff12] font-semibold">{item.title}</h4>
                      <p className="text-gray-400 text-sm">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative h-[400px] overflow-hidden rounded-lg border border-[#a3ff12]/30">
              <div className="absolute inset-0 bg-gradient-to-br from-[#a3ff12]/10 to-purple-600/10"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-6xl font-bold text-[#a3ff12] mb-2 animate-pulse">76%</div>
                  <div className="text-purple-400 animate-fade-in-out">Prediction Accuracy</div>
                  <div className="mt-8 space-y-2">
                    <div className="w-48 h-2 bg-gray-800 rounded-full overflow-hidden">
                      <div className="w-4/5 h-full bg-gradient-to-r from-[#a3ff12] to-purple-500 animate-pulse"></div>
                    </div>
                    <div className="text-xs text-gray-400">
                      <span className="inline-block animate-text-slide">
                        Processing orbital data
                        <span className="animate-dots">...</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Astrological Patterns Section */}
        <section className="mt-32 relative">
          <div className="absolute -right-8 top-0 w-1 h-full bg-gradient-to-b from-purple-500 to-transparent opacity-50"></div>
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="order-2 md:order-1 relative h-[400px] overflow-hidden rounded-lg border border-purple-500/30">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 to-[#a3ff12]/10"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative w-64 h-64">
                  {/* Zodiac wheel animation */}
                  <div className="absolute inset-0 rounded-full border-2 border-purple-500/50 animate-spin-slow"></div>
                  <div className="absolute inset-4 rounded-full border border-[#a3ff12]/30 animate-spin-slow" style={{ animationDirection: "reverse" }}></div>
                  <div className="absolute inset-8 rounded-full border border-purple-500/20"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-3xl mb-2">♃ ☍ ♅</div>
                      <div className="text-sm text-purple-400">Jupiter Opposition Uranus</div>
                      <div className="text-xs text-[#a3ff12] mt-2">High Volatility Expected</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className={`order-1 md:order-2 transform transition-all duration-1000 ${isLoaded ? "translate-x-0 opacity-100" : "translate-x-20 opacity-0"}`}>
              <h2 className="text-4xl font-bold text-purple-400 mb-2">ASTROLOGICAL PATTERNS</h2>
              <h3 className="text-2xl text-[#a3ff12] mb-6">Ancient Wisdom for Modern Markets</h3>
              <p className="text-gray-300 mb-8 leading-relaxed">
                For millennia, celestial bodies have influenced human behavior and earthly events. Our platform applies these 
                timeless principles to cryptocurrency markets, identifying correlations between planetary alignments and price action.
              </p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { planet: "Mercury Retrograde", effect: "Communication delays, technical glitches", impact: "High" },
                  { planet: "Full Moon Phases", effect: "Emotional trading, volume spikes", impact: "Medium" },
                  { planet: "Saturn Returns", effect: "Long-term trend reversals", impact: "Critical" },
                  { planet: "Venus-Mars Aspects", effect: "Risk appetite fluctuations", impact: "Medium" }
                ].map((item, idx) => (
                  <div key={idx} className="bg-black/50 border border-purple-500/30 p-4 rounded-lg">
                    <h4 className="text-purple-400 font-semibold text-sm">{item.planet}</h4>
                    <p className="text-gray-400 text-xs mt-1">{item.effect}</p>
                    <div className="mt-2 text-xs">
                      <span className="text-gray-500">Impact: </span>
                      <span className={`font-semibold ${
                        item.impact === "Critical" ? "text-red-500" : 
                        item.impact === "High" ? "text-[#a3ff12]" : "text-yellow-500"
                      }`}>{item.impact}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Luna AI Chat Section - Enhanced CTA */}
        <section className="mt-32 relative">
          <div className="absolute -left-8 top-0 w-1 h-full bg-gradient-to-b from-[#a3ff12] to-transparent opacity-50"></div>
          <div className="text-center mb-12">
            <h2 className="text-5xl font-bold text-[#a3ff12] mb-2">MEET LUNA AI</h2>
            <h3 className="text-3xl text-purple-400 mb-4">Your Personal Orbital Trading Companion</h3>
            <p className="text-gray-300 max-w-2xl mx-auto mb-8">
              Experience the future of trading with our AI-powered celestial oracle. Luna combines real-time market data 
              with ancient astrological wisdom to provide insights no other platform can offer.
            </p>
            <Link href="/luna-chat">
              <button className="px-10 py-4 bg-gradient-to-r from-[#a3ff12] to-purple-500 text-black font-bold text-lg hover:from-purple-500 hover:to-[#a3ff12] transition-all transform hover:scale-105 shadow-lg hover:shadow-[#a3ff12]/50">
                START CHATTING WITH LUNA AI
              </button>
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: "Natural Language Queries",
                desc: "Ask questions in plain English about market conditions and orbital influences",
                example: '"How will the upcoming lunar eclipse affect Bitcoin?"'
              },
              {
                title: "Personalized Insights",
                desc: "Get trading suggestions based on your birth chart and risk profile",
                example: '"What cryptocurrencies align with my astrological profile?"'
              },
              {
                title: "Real-Time Alerts",
                desc: "Receive notifications when orbital events align with your trading strategy",
                example: '"Alert me when Mercury enters my profit zone"'
              }
            ].map((feature, idx) => (
              <Link key={idx} href="/luna-chat" className="block group">
                <div className="bg-black/50 border border-[#a3ff12]/30 p-6 rounded-lg hover:border-[#a3ff12] transition-all cursor-pointer transform hover:scale-105">
                  <h4 className="text-[#a3ff12] font-bold text-xl mb-3">{feature.title}</h4>
                  <p className="text-gray-400 text-sm mb-4 leading-relaxed">{feature.desc}</p>
                  <div className="bg-gray-900/50 p-3 rounded border border-gray-800">
                    <p className="text-xs text-purple-400 italic">{feature.example}</p>
                  </div>
                  <div className="mt-4 text-xs text-[#a3ff12] opacity-0 group-hover:opacity-100 transition-opacity text-right">
                    Try with Luna AI →
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Trading Signals Section */}
        <section className="mt-32 relative">
          <div className="absolute -right-8 top-0 w-1 h-full bg-gradient-to-b from-purple-500 to-transparent opacity-50"></div>
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-purple-400 mb-2">ORBIT TRADING SIGNALS</h2>
            <h3 className="text-2xl text-[#a3ff12]">Multi-Dimensional Market Intelligence</h3>
          </div>
          <div className="bg-black/50 border border-purple-500/30 rounded-lg p-8">
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h4 className="text-[#a3ff12] font-bold text-xl mb-4">Signal Generation Process</h4>
                <div className="space-y-3">
                  {[
                    "Technical indicators analyzed (RSI, MACD, Fibonacci)",
                    "Astrological aspects calculated in real-time",
                    "AI correlation engine processes combined data",
                    "Risk-adjusted signals generated with confidence scores",
                    "Personalized filters applied based on user preferences"
                  ].map((step, idx) => (
                    <div key={idx} className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 text-sm font-bold">
                        {idx + 1}
                      </div>
                      <p className="text-gray-300 text-sm">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-purple-400 font-bold text-xl mb-4">Live Signal Example</h4>
                <div className="bg-gray-900/50 border border-[#a3ff12]/30 rounded-lg p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h5 className="text-[#a3ff12] font-bold">BTC/USDT</h5>
                      <p className="text-xs text-gray-400">Long Position</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-500">BUY</div>
                      <div className="text-xs text-gray-400">85% Confidence</div>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Entry:</span>
                      <span className="text-white">$67,250</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Target 1:</span>
                      <span className="text-green-400">$69,500 (+3.3%)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Stop Loss:</span>
                      <span className="text-red-400">$66,100 (-1.7%)</span>
                    </div>
                    <div className="pt-2 border-t border-gray-800">
                      <p className="text-xs text-purple-400">
                        ⚡ Jupiter trine Bitcoin's natal Sun - Expansion energy detected
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Risk Management Section */}
        <section className="mt-32 mb-24 relative">
          <div className="absolute -left-8 top-0 w-1 h-full bg-gradient-to-b from-[#a3ff12] to-transparent opacity-50"></div>
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#a3ff12] mb-2">ORBIT RISK ORACLE</h2>
            <h3 className="text-2xl text-purple-400">Protect Your Portfolio with Planetary Wisdom</h3>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              {
                title: "Volatility Forecast",
                desc: "Predicts market turbulence based on planetary aspects",
                value: "Medium-High",
                color: "text-yellow-500"
              },
              {
                title: "Optimal Position Size",
                desc: "Calculates safe exposure levels for current orbital climate",
                value: "2.5% per trade",
                color: "text-[#a3ff12]"
              },
              {
                title: "Mercury Retrograde Shield",
                desc: "Automatic protection during communication planet reversals",
                value: "Active",
                color: "text-purple-400"
              },
              {
                title: "Lunar Cycle Tracker",
                desc: "Adjusts leverage based on moon phases",
                value: "Waxing Gibbous",
                color: "text-blue-400"
              }
            ].map((item, idx) => (
              <div key={idx} className="bg-black/50 border border-[#a3ff12]/30 p-6 rounded-lg text-center">
                <h4 className="text-[#a3ff12] font-bold mb-2">{item.title}</h4>
                <p className="text-gray-400 text-xs mb-4">{item.desc}</p>
                <div className={`text-2xl font-bold ${item.color}`}>{item.value}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Scroll indicator */}
        <div className="absolute bottom-12 right-12 w-20 h-20 animate-spin-slow">
          <div className="relative w-full h-full">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-3 h-3 bg-gradient-to-br from-[#a3ff12] to-purple-500 rounded-full"></div>
            </div>
            <svg className="w-full h-full text-[#a3ff12]" viewBox="0 0 100 100">
              <path
                d="M 50,50 m 0,-45 a 45,45 0 1,1 0,90 a 45,45 0 1,1 0,-90"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray="5 5"
                className="animate-spin-slow"
                style={{ animationDirection: "reverse" }}
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Background pattern */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMyMjIiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0aDR2MWgtNHYtMXptMC0yaDF2NGgtMXYtNHptMi0yaDF2MWgtMXYtMXptLTIgMmgxdjFoLTF2LTF6bS0yLTJoMXYxaC0xdi0xem0yLTJoMXYxaC0xdi0xem0tMiAyaDF2MWgtMXYtMXptLTIgMGgxdjFoLTF2LTF6bS0yIDBoMXYxaC0xdi0xem0tMiAwaDF2MWgtMXYtMXptLTIgMGgxdjFoLTF2LTF6bS0yIDBoMXYxaC0xdi0xeiIvPjwvZz48L2c+PC9zdmc+')] opacity-30"></div>

      {/* Scan line effect */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="w-full h-[2px] bg-gradient-to-r from-transparent via-[#a3ff12] to-transparent opacity-20 scanline"></div>
      </div>
    </div>
  )
}