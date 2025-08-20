"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState, useRef } from "react"
import { MessageCircle, Sparkles, TrendingUp, Brain, Shield, Moon, Star, Zap, ArrowRight, Bot, ChevronDown, Play, Globe, Users, BarChart3 } from "lucide-react"
import LunaChatEnhanced from "@/components/luna-chat-enhanced"
import './styles/chat.css'

export default function OrbitAIHeroLanding() {
  const [scrollPosition, setScrollPosition] = useState(0)
  const [isLoaded, setIsLoaded] = useState(false)
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [typedText, setTypedText] = useState("")
  const [showChatPreview, setShowChatPreview] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Typing animation for hero text
  const fullText = "Your Celestial Trading Oracle"
  useEffect(() => {
    let index = 0
    const timer = setInterval(() => {
      if (index <= fullText.length) {
        setTypedText(fullText.slice(0, index))
        index++
      } else {
        clearInterval(timer)
      }
    }, 100)
    return () => clearInterval(timer)
  }, [])

  // Enhanced particle animation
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
      type: 'star' | 'planet' | 'comet'
    }[] = []

    const createParticles = () => {
      // Create diverse celestial particles
      for (let i = 0; i < 100; i++) {
        const type = Math.random() > 0.8 ? 'comet' : Math.random() > 0.5 ? 'planet' : 'star'
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: type === 'comet' ? Math.random() * 4 + 2 : Math.random() * 3 + 0.5,
          speedX: type === 'comet' ? Math.random() * 2 - 1 : Math.random() * 0.3 - 0.15,
          speedY: type === 'comet' ? Math.random() * 2 - 1 : Math.random() * 0.3 - 0.15,
          color: Math.random() > 0.5 ? "#a3ff12" : Math.random() > 0.5 ? "#a855f7" : "#ffffff",
          alpha: Math.random() * 0.8 + 0.2,
          pulse: Math.random() * Math.PI * 2,
          type
        })
      }
    }

    const animateParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        
        if (p.pulse !== undefined) {
          p.pulse += 0.05
          const pulseFactor = 1 + Math.sin(p.pulse) * 0.3
          const currentSize = p.size * pulseFactor
          
          if (p.type === 'comet') {
            // Draw comet with tail
            const gradient = ctx.createLinearGradient(p.x - 20, p.y, p.x, p.y)
            gradient.addColorStop(0, p.color + "00")
            gradient.addColorStop(1, p.color + "ff")
            ctx.strokeStyle = gradient
            ctx.lineWidth = currentSize
            ctx.beginPath()
            ctx.moveTo(p.x - 20, p.y)
            ctx.lineTo(p.x, p.y)
            ctx.stroke()
          }
          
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
    setTimeout(() => setShowChatPreview(true), 1500)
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
      {/* Background layers */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/background.png"
          alt="Orbit background"
          fill
          className="object-cover opacity-20"
          quality={50}
          priority
          sizes="100vw"
        />
      </div>

      {/* Animated particle canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 z-10 opacity-70 pointer-events-none" />

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/30 via-transparent to-[#a3ff12]/20 pointer-events-none z-20"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent pointer-events-none z-20"></div>

      {/* Navigation */}
      <nav className={`relative z-30 p-6 transform transition-all duration-1000 ${isLoaded ? "translate-y-0 opacity-100" : "-translate-y-20 opacity-0"}`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#a3ff12] to-purple-500 flex items-center justify-center animate-pulse">
                <div className="w-7 h-7 rounded-full border-2 border-black"></div>
              </div>
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#a3ff12] to-purple-500 blur-lg opacity-50"></div>
            </div>
            <span className="text-[#a3ff12] font-bold text-2xl">ORBIT AI</span>
          </div>
          
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/dashboard" className="text-gray-300 hover:text-[#a3ff12] transition-colors">Dashboard</Link>
            <Link href="/luna-chat" className="text-gray-300 hover:text-[#a3ff12] transition-colors">Luna Chat</Link>
            <Link href="#features" className="text-gray-300 hover:text-[#a3ff12] transition-colors">Features</Link>
            <button
              onClick={() => setIsChatOpen(true)}
              className="px-6 py-2.5 bg-gradient-to-r from-[#a3ff12] to-purple-500 text-black font-bold rounded-full hover:shadow-lg hover:shadow-[#a3ff12]/50 transition-all transform hover:scale-105"
            >
              Launch Luna AI
            </button>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative z-30 max-w-7xl mx-auto px-6 pt-20 pb-32">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Column - Text Content */}
          <div className={`space-y-8 transform transition-all duration-1000 ${isLoaded ? "translate-x-0 opacity-100" : "-translate-x-20 opacity-0"}`}>
            
            {/* Badge */}
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-[#a3ff12]/10 to-purple-500/10 border border-[#a3ff12]/30 rounded-full animate-pulse">
              <Sparkles className="w-4 h-4 text-[#a3ff12]" />
              <span className="text-sm text-[#a3ff12] font-medium">AI-Powered Astrological Trading</span>
            </div>

            {/* Main Heading */}
            <div>
              <h1 className="text-5xl md:text-7xl font-bold leading-none">
                <span className="bg-gradient-to-r from-[#a3ff12] to-green-400 bg-clip-text text-transparent">
                  Meet Luna AI
                </span>
                <br />
                <span className="text-white text-3xl md:text-5xl mt-2 block">
                  {typedText}
                  <span className="animate-pulse">|</span>
                </span>
              </h1>
            </div>

            {/* Description */}
            <p className="text-xl text-gray-300 leading-relaxed max-w-lg">
              Harness the power of <span className="text-[#a3ff12] font-semibold">celestial wisdom</span> combined with 
              <span className="text-purple-400 font-semibold"> advanced AI</span> for cryptocurrency trading. 
              Luna AI interprets cosmic patterns to provide unique market insights that traditional analysis alone cannot reveal.
            </p>

            {/* Feature Pills */}
            <div className="flex flex-wrap gap-3">
              {[
                { icon: TrendingUp, text: "Real-Time Analysis" },
                { icon: Moon, text: "Lunar Cycles" },
                { icon: Brain, text: "AI Predictions" },
                { icon: Shield, text: "Risk Oracle" }
              ].map((feature, idx) => (
                <div key={idx} className="flex items-center space-x-2 px-4 py-2 bg-black/50 border border-gray-700 rounded-full hover:border-[#a3ff12]/50 transition-colors">
                  <feature.icon className="w-4 h-4 text-[#a3ff12]" />
                  <span className="text-sm text-gray-300">{feature.text}</span>
                </div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => setIsChatOpen(true)}
                className="group px-8 py-4 bg-gradient-to-r from-[#a3ff12] to-purple-500 text-black font-bold rounded-full hover:shadow-2xl hover:shadow-[#a3ff12]/50 transition-all transform hover:scale-105 flex items-center justify-center space-x-3"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Start Chatting with Luna</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              
              <button
                onClick={() => setShowChatPreview(!showChatPreview)}
                className="group px-8 py-4 bg-transparent border-2 border-[#a3ff12] text-[#a3ff12] font-bold rounded-full hover:bg-[#a3ff12]/10 transition-all flex items-center justify-center space-x-3"
              >
                <Play className="w-5 h-5" />
                <span>Watch Demo</span>
              </button>
            </div>

            {/* Trust Indicators */}
            <div className="flex items-center space-x-8 pt-8 border-t border-gray-800">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-purple-400" />
                <div>
                  <div className="text-2xl font-bold text-white">10K+</div>
                  <div className="text-xs text-gray-400">Active Traders</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <BarChart3 className="w-5 h-5 text-[#a3ff12]" />
                <div>
                  <div className="text-2xl font-bold text-white">76%</div>
                  <div className="text-xs text-gray-400">Accuracy Rate</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Globe className="w-5 h-5 text-blue-400" />
                <div>
                  <div className="text-2xl font-bold text-white">24/7</div>
                  <div className="text-xs text-gray-400">Live Analysis</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Chat Preview */}
          <div className={`relative transform transition-all duration-1000 delay-500 ${isLoaded ? "translate-x-0 opacity-100" : "translate-x-20 opacity-0"}`}>
            
            {/* Floating Elements */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br from-[#a3ff12]/20 to-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-gradient-to-br from-purple-500/20 to-[#a3ff12]/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
            
            {/* Chat Preview Window */}
            <div className={`relative bg-gray-900/90 backdrop-blur-xl border-2 border-[#a3ff12]/30 rounded-2xl shadow-2xl shadow-[#a3ff12]/20 overflow-hidden transform transition-all duration-500 ${
              showChatPreview ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
            }`}>
              
              {/* Chat Header */}
              <div className="bg-gradient-to-r from-[#a3ff12]/20 via-purple-500/20 to-blue-500/20 p-4 border-b border-[#a3ff12]/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#a3ff12] to-purple-500 flex items-center justify-center">
                        <Bot className="w-6 h-6 text-black" />
                      </div>
                      <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-900"></div>
                    </div>
                    <div>
                      <h3 className="font-bold text-[#a3ff12]">Luna AI</h3>
                      <p className="text-xs text-gray-400">Online • Analyzing cosmic patterns...</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <Moon className="w-4 h-4 text-purple-400" />
                    <Zap className="w-4 h-4 text-[#a3ff12]" />
                  </div>
                </div>
              </div>

              {/* Chat Messages Preview */}
              <div className="p-6 space-y-4 h-[400px] overflow-hidden">
                {/* User Message */}
                <div className="flex justify-end animate-slideInRight">
                  <div className="max-w-[70%] bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 rounded-2xl p-4">
                    <p className="text-sm text-gray-200">What's the best time to trade Bitcoin today?</p>
                  </div>
                </div>

                {/* Luna Response */}
                <div className="flex justify-start animate-slideInLeft">
                  <div className="max-w-[85%] bg-gradient-to-r from-gray-800/50 to-gray-900/50 border border-gray-700 rounded-2xl p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Sparkles className="w-4 h-4 text-purple-400" />
                      <span className="text-xs text-purple-400 font-semibold">Luna AI</span>
                    </div>
                    <div className="space-y-2 text-sm text-gray-200">
                      <p>
                        🌙 <strong className="text-[#a3ff12]">Optimal Trading Window Detected!</strong>
                      </p>
                      <p>
                        The cosmos aligns favorably for BTC today. With the Moon in <span className="text-purple-400">Waxing Gibbous</span> phase 
                        and Jupiter forming a harmonious trine, we're seeing:
                      </p>
                      <ul className="space-y-1 ml-4">
                        <li>→ <span className="text-[#a3ff12]">Peak window:</span> 2:00 PM - 6:00 PM EST</li>
                        <li>→ <span className="text-[#a3ff12]">Current RSI:</span> 58 (Bullish momentum)</li>
                        <li>→ <span className="text-[#a3ff12]">Planetary Risk:</span> Low-Medium</li>
                      </ul>
                      <p className="text-xs text-gray-400 italic mt-2">
                        "As above, so below - the stars favor bold moves today"
                      </p>
                    </div>
                  </div>
                </div>

                {/* Typing Indicator */}
                <div className="flex justify-start">
                  <div className="bg-gray-800/50 border border-gray-700 rounded-2xl px-4 py-3">
                    <div className="flex items-center space-x-2">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-[#a3ff12] rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                      </div>
                      <span className="text-xs text-gray-400">Analyzing market constellations...</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Chat Input Preview */}
              <div className="p-4 border-t border-gray-800 bg-gray-900/50">
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    placeholder="Ask about cosmic trading patterns..."
                    className="flex-1 bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-2 text-sm text-gray-400"
                    disabled
                  />
                  <button className="p-2 bg-gradient-to-r from-[#a3ff12] to-purple-500 rounded-xl">
                    <ArrowRight className="w-5 h-5 text-black" />
                  </button>
                </div>
              </div>
            </div>

            {/* Interactive Hint */}
            <div className="absolute -bottom-20 left-1/2 transform -translate-x-1/2 flex flex-col items-center space-y-2 animate-bounce">
              <span className="text-xs text-gray-400">Try it yourself</span>
              <ChevronDown className="w-5 h-5 text-[#a3ff12]" />
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="relative z-30 max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-white mb-4">
            Why Traders Choose <span className="text-[#a3ff12]">Luna AI</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Combining millennia of celestial wisdom with cutting-edge artificial intelligence
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: Brain,
              title: "Advanced AI Analysis",
              description: "GPT-4 powered responses with real-time market data integration",
              gradient: "from-purple-500 to-pink-500"
            },
            {
              icon: Moon,
              title: "Celestial Correlations",
              description: "Track moon phases, planetary movements, and their market impacts",
              gradient: "from-[#a3ff12] to-green-500"
            },
            {
              icon: Shield,
              title: "Risk Management Oracle",
              description: "Calculate optimal position sizes based on cosmic volatility index",
              gradient: "from-blue-500 to-cyan-500"
            }
          ].map((feature, idx) => (
            <div key={idx} className="group relative">
              <div className="absolute inset-0 bg-gradient-to-r ${feature.gradient} opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity"></div>
              <div className="relative bg-gray-900/50 border border-gray-800 group-hover:border-[#a3ff12]/50 rounded-2xl p-8 transition-all">
                <div className={`w-14 h-14 bg-gradient-to-r ${feature.gradient} rounded-xl flex items-center justify-center mb-6`}>
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative z-30 max-w-4xl mx-auto px-6 py-20 text-center">
        <div className="bg-gradient-to-r from-[#a3ff12]/10 to-purple-500/10 border border-[#a3ff12]/30 rounded-3xl p-12">
          <h2 className="text-4xl font-bold text-white mb-4">
            Ready to Trade with Cosmic Intelligence?
          </h2>
          <p className="text-xl text-gray-300 mb-8">
            Join thousands of traders using Luna AI for celestial-powered insights
          </p>
          <button
            onClick={() => setIsChatOpen(true)}
            className="px-10 py-4 bg-gradient-to-r from-[#a3ff12] to-purple-500 text-black font-bold text-lg rounded-full hover:shadow-2xl hover:shadow-[#a3ff12]/50 transition-all transform hover:scale-105"
          >
            Launch Luna AI Now
          </button>
        </div>
      </section>

      {/* Luna Chat Window */}
      <LunaChatEnhanced isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

      {/* Custom Styles */}
      <style jsx>{`
        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .animate-slideInRight {
          animation: slideInRight 0.5s ease-out;
        }

        .animate-slideInLeft {
          animation: slideInLeft 0.5s ease-out 0.3s both;
        }
      `}</style>
    </div>
  )
}