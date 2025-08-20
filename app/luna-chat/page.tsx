"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import LunaChatEnhanced from "@/components/luna-chat-enhanced"
import '@/styles/chat.css'
import { Home, Moon, TrendingUp, Brain, Shield, Sparkles } from "lucide-react"

export default function LunaChatPage() {
  const [activeFeature, setActiveFeature] = useState<string | null>(null)

  const features = [
    {
      id: 'price',
      icon: TrendingUp,
      title: 'Price Analysis',
      description: 'Technical indicators combined with celestial patterns',
      color: 'from-[#a3ff12] to-green-500'
    },
    {
      id: 'sentiment',
      icon: Brain,
      title: 'Sentiment Analysis',
      description: 'Social media sentiment aligned with orbital cycles',
      color: 'from-purple-500 to-pink-500'
    },
    {
      id: 'risk',
      icon: Shield,
      title: 'Risk Assessment',
      description: 'Position sizing based on planetary volatility',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      id: 'celestial',
      icon: Moon,
      title: 'Celestial Correlation',
      description: 'Planetary aspects and market movements',
      color: 'from-yellow-500 to-orange-500'
    }
  ]

  return (
    <div className="min-h-screen bg-[#0a0a0a] relative overflow-hidden">
      {/* Background */}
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

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/30 via-transparent to-[#a3ff12]/20 pointer-events-none z-10"></div>

      {/* Navigation */}
      <nav className="relative z-20 p-6 border-b border-[#a3ff12]/30 bg-black/50 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#a3ff12] to-purple-500 flex items-center justify-center animate-pulse">
              <div className="w-6 h-6 rounded-full border-2 border-black"></div>
            </div>
            <span className="text-[#a3ff12] font-bold text-xl">ORBIT AI</span>
          </Link>
          
          <div className="flex items-center space-x-4">
            <Link
              href="/dashboard"
              className="px-4 py-2 text-sm text-gray-300 hover:text-[#a3ff12] transition-colors"
            >
              Dashboard
            </Link>
            <Link
              href="/"
              className="p-2 text-gray-300 hover:text-[#a3ff12] transition-colors"
            >
              <Home className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="relative z-20 max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Panel - Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-4xl font-bold text-[#a3ff12] mb-2">Luna AI Assistant</h1>
              <p className="text-xl text-purple-400">Your Orbital Trading Intelligence Companion</p>
            </div>

            <div className="bg-black/50 border border-[#a3ff12]/30 rounded-lg p-6 backdrop-blur-sm">
              <h2 className="text-xl font-bold text-[#a3ff12] mb-4 flex items-center">
                <Sparkles className="w-5 h-5 mr-2" />
                Intelligent Features
              </h2>
              <div className="space-y-4">
                {features.map((feature) => {
                  const Icon = feature.icon
                  return (
                    <div
                      key={feature.id}
                      className={`p-4 rounded-lg border transition-all cursor-pointer ${
                        activeFeature === feature.id
                          ? 'border-[#a3ff12] bg-[#a3ff12]/10'
                          : 'border-gray-800 hover:border-gray-700 bg-black/30'
                      }`}
                      onClick={() => setActiveFeature(activeFeature === feature.id ? null : feature.id)}
                    >
                      <div className="flex items-start space-x-3">
                        <div className={`p-2 rounded-lg bg-gradient-to-r ${feature.color} bg-opacity-20`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-white mb-1">{feature.title}</h3>
                          <p className="text-sm text-gray-400">{feature.description}</p>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Sample Queries */}
            <div className="bg-black/50 border border-purple-500/30 rounded-lg p-6 backdrop-blur-sm">
              <h2 className="text-xl font-bold text-purple-400 mb-4">Sample Queries</h2>
              <div className="space-y-2 text-sm">
                <div className="p-3 bg-gray-900/50 rounded border border-gray-800">
                  <p className="text-gray-300">"Analyze BTC with current moon phase"</p>
                </div>
                <div className="p-3 bg-gray-900/50 rounded border border-gray-800">
                  <p className="text-gray-300">"What's the social sentiment for ETH?"</p>
                </div>
                <div className="p-3 bg-gray-900/50 rounded border border-gray-800">
                  <p className="text-gray-300">"Calculate risk for a $10,000 position"</p>
                </div>
                <div className="p-3 bg-gray-900/50 rounded border border-gray-800">
                  <p className="text-gray-300">"How will Mercury retrograde affect crypto?"</p>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-black/50 border border-[#a3ff12]/30 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-[#a3ff12]">76%</div>
                <div className="text-xs text-gray-400">Prediction Accuracy</div>
              </div>
              <div className="bg-black/50 border border-purple-500/30 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-purple-400">24/7</div>
                <div className="text-xs text-gray-400">Market Monitoring</div>
              </div>
            </div>
          </div>

          {/* Right Panel - Enhanced Chat */}
          <div className="h-[800px] bg-gray-900/95 backdrop-blur-lg border border-[#a3ff12]/30 rounded-2xl shadow-2xl shadow-[#a3ff12]/20 overflow-hidden cosmic-glow">
            <LunaChatEnhanced embedded={true} />
          </div>
        </div>
      </div>
    </div>
  )
}