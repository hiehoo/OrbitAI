"use client"

import { useState, useEffect } from "react"
import { Settings, Key, Save, Eye, EyeOff, CheckCircle, AlertCircle } from "lucide-react"
import { enhancedChatService } from "@/lib/enhanced-chat-service"

interface APISettingsProps {
  isOpen: boolean
  onClose: () => void
}

export default function APISettings({ isOpen, onClose }: APISettingsProps) {
  const [openAIKey, setOpenAIKey] = useState("")
  const [coinGeckoKey, setCoinGeckoKey] = useState("")
  const [showOpenAIKey, setShowOpenAIKey] = useState(false)
  const [showCoinGeckoKey, setShowCoinGeckoKey] = useState(false)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')

  useEffect(() => {
    // Load saved keys from localStorage
    if (typeof window !== 'undefined') {
      const savedOpenAI = localStorage.getItem('openai_api_key') || ''
      const savedCoinGecko = localStorage.getItem('coingecko_api_key') || ''
      
      setOpenAIKey(savedOpenAI)
      setCoinGeckoKey(savedCoinGecko)
    }
  }, [])

  const handleSave = async () => {
    setSaveStatus('saving')
    
    try {
      // Save to localStorage and update service
      if (typeof window !== 'undefined') {
        localStorage.setItem('openai_api_key', openAIKey)
        localStorage.setItem('coingecko_api_key', coinGeckoKey)
        
        enhancedChatService.setOpenAIKey(openAIKey)
        enhancedChatService.setCoinGeckoKey(coinGeckoKey)
      }
      
      setSaveStatus('saved')
      setTimeout(() => setSaveStatus('idle'), 3000)
    } catch (error) {
      console.error('Error saving API keys:', error)
      setSaveStatus('error')
      setTimeout(() => setSaveStatus('idle'), 3000)
    }
  }

  const testOpenAIConnection = async () => {
    if (!openAIKey) {
      alert('Please enter an OpenAI API key first')
      return
    }

    try {
      const response = await fetch('https://api.openai.com/v1/models', {
        headers: {
          'Authorization': `Bearer ${openAIKey}`
        }
      })

      if (response.ok) {
        alert('OpenAI API key is valid! Connection successful.')
      } else {
        alert('Invalid OpenAI API key. Please check and try again.')
      }
    } catch (error) {
      alert('Failed to test OpenAI connection. Please check your key.')
    }
  }

  const testCoinGeckoConnection = async () => {
    try {
      const url = coinGeckoKey 
        ? `https://pro-api.coingecko.com/api/v3/ping?x_cg_pro_api_key=${coinGeckoKey}`
        : 'https://api.coingecko.com/api/v3/ping'
      
      const response = await fetch(url)

      if (response.ok) {
        alert('CoinGecko API connection successful!')
      } else {
        alert('Failed to connect to CoinGecko. Please check your key.')
      }
    } catch (error) {
      alert('Failed to test CoinGecko connection.')
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-gray-900 border border-[#a3ff12]/30 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Settings className="w-6 h-6 text-[#a3ff12]" />
              <h2 className="text-xl font-bold text-[#a3ff12]">API Settings</h2>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* OpenAI API Key */}
          <div className="space-y-2">
            <label className="flex items-center space-x-2 text-sm font-medium text-gray-300">
              <Key className="w-4 h-4" />
              <span>OpenAI API Key</span>
              <span className="text-xs text-purple-400">(Required for AI responses)</span>
            </label>
            <div className="flex space-x-2">
              <div className="flex-1 relative">
                <input
                  type={showOpenAIKey ? "text" : "password"}
                  value={openAIKey}
                  onChange={(e) => setOpenAIKey(e.target.value)}
                  placeholder="sk-..."
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-[#a3ff12]/50"
                />
                <button
                  onClick={() => setShowOpenAIKey(!showOpenAIKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showOpenAIKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <button
                onClick={testOpenAIConnection}
                className="px-4 py-2 bg-purple-500/20 border border-purple-500/50 rounded-lg text-purple-400 hover:bg-purple-500/30 transition-colors text-sm"
              >
                Test
              </button>
            </div>
            <p className="text-xs text-gray-500">
              Get your API key from{' '}
              <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline">
                platform.openai.com
              </a>
            </p>
          </div>

          {/* CoinGecko API Key */}
          <div className="space-y-2">
            <label className="flex items-center space-x-2 text-sm font-medium text-gray-300">
              <Key className="w-4 h-4" />
              <span>CoinGecko API Key</span>
              <span className="text-xs text-green-400">(Not Required - App works without it!)</span>
            </label>
            <div className="flex space-x-2">
              <div className="flex-1 relative">
                <input
                  type={showCoinGeckoKey ? "text" : "password"}
                  value={coinGeckoKey}
                  onChange={(e) => setCoinGeckoKey(e.target.value)}
                  placeholder="CG-... (optional)"
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-[#a3ff12]/50"
                />
                <button
                  onClick={() => setShowCoinGeckoKey(!showCoinGeckoKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showCoinGeckoKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <button
                onClick={testCoinGeckoConnection}
                className="px-4 py-2 bg-green-500/20 border border-green-500/50 rounded-lg text-green-400 hover:bg-green-500/30 transition-colors text-sm"
              >
                Test
              </button>
            </div>
            <p className="text-xs text-gray-500">
              ✅ App uses FREE public APIs (Binance, CoinCap.io) - no key needed!{' '}
              <br />
              Optional: Add CoinGecko key for higher rate limits from{' '}
              <a href="https://www.coingecko.com/en/api/pricing" target="_blank" rel="noopener noreferrer" className="text-green-400 hover:underline">
                coingecko.com
              </a>
            </p>
          </div>

          {/* Info Box */}
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-blue-400 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-blue-400">About API Keys</h3>
                <p className="text-xs text-gray-300">
                  • OpenAI key enables intelligent chat responses and advanced analysis
                </p>
                <p className="text-xs text-gray-300">
                  • Real-time crypto prices work WITHOUT any API keys! 🎉
                </p>
                <p className="text-xs text-gray-300">
                  • We use FREE public APIs: Binance, CoinCap.io, CoinGecko (no auth)
                </p>
                <p className="text-xs text-gray-300">
                  • Keys are stored locally in your browser and never sent to our servers
                </p>
                <p className="text-xs text-gray-300">
                  • App automatically falls back between multiple free data sources
                </p>
              </div>
            </div>
          </div>

          {/* Additional APIs Coming Soon */}
          <div className="bg-gray-800/50 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-gray-400 mb-3">Coming Soon</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">News API (Sentiment Analysis)</span>
                <span className="text-yellow-500">In Development</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Twitter API (Social Sentiment)</span>
                <span className="text-yellow-500">In Development</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Astronomy API (Precise Celestial Data)</span>
                <span className="text-yellow-500">In Development</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-800">
          <div className="flex items-center justify-between">
            <div className="text-xs text-gray-500">
              {saveStatus === 'saved' && (
                <span className="flex items-center space-x-1 text-green-400">
                  <CheckCircle className="w-4 h-4" />
                  <span>Settings saved successfully</span>
                </span>
              )}
              {saveStatus === 'error' && (
                <span className="flex items-center space-x-1 text-red-400">
                  <AlertCircle className="w-4 h-4" />
                  <span>Error saving settings</span>
                </span>
              )}
            </div>
            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saveStatus === 'saving'}
                className="px-6 py-2 bg-gradient-to-r from-[#a3ff12] to-green-500 text-black font-semibold rounded-lg hover:from-green-500 hover:to-[#a3ff12] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <Save className="w-4 h-4" />
                <span>{saveStatus === 'saving' ? 'Saving...' : 'Save Settings'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}