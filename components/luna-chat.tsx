"use client"

import { useState, useRef, useEffect } from "react"
import { Send, Sparkles, TrendingUp, Brain, Shield, Moon, X, Maximize2, Minimize2, Settings } from "lucide-react"
import { enhancedChatService } from "@/lib/enhanced-chat-service"
import { type Message } from "@/lib/chat-service"
import APISettings from "./api-settings"

interface LunaChatProps {
  isOpen?: boolean
  onClose?: () => void
  embedded?: boolean
}

export default function LunaChat({ isOpen = true, onClose, embedded = false }: LunaChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Welcome to Luna AI! I'm your orbital trading assistant powered by real-time data and AI. 

I can help you with:
• Real-time price analysis with technical indicators (Works without API keys!)
• Celestial event correlations
• Social sentiment analysis
• Risk assessment and position sizing

💡 Good news: Real-time crypto prices work automatically using free public APIs!
   Optional: Add OpenAI key in settings (⚙️) for enhanced AI responses.

How can I assist you today?`,
      timestamp: new Date()
    }
  ])
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  // Handle sending message
  const handleSend = async () => {
    if (!input.trim()) return

    const userMessage: Message = {
      id: `user_${Date.now()}`,
      role: "user",
      content: input,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput("")
    setIsTyping(true)

    try {
      // Process message through enhanced chat service with real-time data
      const response = await enhancedChatService.processEnhancedMessage(input)
      setMessages(prev => [...prev, response])
    } catch (error) {
      console.error("Error processing message:", error)
      setMessages(prev => [...prev, {
        id: `error_${Date.now()}`,
        role: "assistant",
        content: "I apologize, but I encountered an error. Please try again.",
        timestamp: new Date()
      }])
    } finally {
      setIsTyping(false)
    }
  }

  // Handle quick actions
  const handleQuickAction = (action: string) => {
    setInput(action)
    inputRef.current?.focus()
  }

  // Format message content with markdown support
  const formatMessageContent = (content: string) => {
    // Simple markdown formatting
    return content
      .split('\n')
      .map((line, i) => {
        // Headers
        if (line.startsWith('**') && line.endsWith('**')) {
          return <div key={i} className="font-bold text-lg mb-2 text-[#a3ff12]">{line.slice(2, -2)}</div>
        }
        // Bullet points
        if (line.startsWith('•')) {
          return <div key={i} className="ml-4 mb-1">{line}</div>
        }
        // Emojis and regular text
        return <div key={i} className="mb-1">{line}</div>
      })
  }

  if (!isOpen && !embedded) return null

  const chatContent = (
    <div className={`flex flex-col h-full ${embedded ? '' : 'max-h-[600px]'}`}>
      {/* Header */}
      <div className="bg-gradient-to-r from-[#a3ff12]/20 to-purple-500/20 p-4 border-b border-[#a3ff12]/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#a3ff12] to-purple-500 flex items-center justify-center animate-pulse">
              <Moon className="w-6 h-6 text-black" />
            </div>
            <div>
              <h3 className="font-bold text-[#a3ff12]">Luna AI Assistant</h3>
              <p className="text-xs text-gray-400">Orbital Trading Intelligence</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowSettings(true)}
              className="p-2 hover:bg-white/10 rounded transition-colors"
              title="API Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
            {!embedded && (
              <>
                <button
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="p-2 hover:bg-white/10 rounded transition-colors"
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-white/10 rounded transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="p-3 border-b border-gray-800 bg-black/50">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleQuickAction("Analyze BTC price with celestial correlations")}
            className="px-3 py-1 text-xs bg-[#a3ff12]/10 border border-[#a3ff12]/30 rounded-full hover:bg-[#a3ff12]/20 transition-colors flex items-center space-x-1"
          >
            <TrendingUp className="w-3 h-3" />
            <span>Price Analysis</span>
          </button>
          <button
            onClick={() => handleQuickAction("Check social sentiment for crypto markets")}
            className="px-3 py-1 text-xs bg-purple-500/10 border border-purple-500/30 rounded-full hover:bg-purple-500/20 transition-colors flex items-center space-x-1"
          >
            <Brain className="w-3 h-3" />
            <span>Sentiment</span>
          </button>
          <button
            onClick={() => handleQuickAction("Calculate risk assessment for my portfolio")}
            className="px-3 py-1 text-xs bg-blue-500/10 border border-blue-500/30 rounded-full hover:bg-blue-500/20 transition-colors flex items-center space-x-1"
          >
            <Shield className="w-3 h-3" />
            <span>Risk Analysis</span>
          </button>
          <button
            onClick={() => handleQuickAction("How will the upcoming lunar eclipse affect Bitcoin?")}
            className="px-3 py-1 text-xs bg-yellow-500/10 border border-yellow-500/30 rounded-full hover:bg-yellow-500/20 transition-colors flex items-center space-x-1"
          >
            <Moon className="w-3 h-3" />
            <span>Celestial</span>
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] ${
                message.role === 'user'
                  ? 'bg-gradient-to-r from-[#a3ff12]/20 to-[#a3ff12]/10 border border-[#a3ff12]/30'
                  : 'bg-gradient-to-r from-purple-500/20 to-purple-500/10 border border-purple-500/30'
              } rounded-lg p-4`}
            >
              {message.role === 'assistant' && (
                <div className="flex items-center space-x-2 mb-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span className="text-xs text-purple-400 font-semibold">Luna AI</span>
                </div>
              )}
              <div className="text-sm text-gray-200">
                {formatMessageContent(message.content)}
              </div>
              <div className="text-xs text-gray-500 mt-2">
                {message.timestamp.toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-gradient-to-r from-purple-500/20 to-purple-500/10 border border-purple-500/30 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
                <span className="text-sm text-purple-400">Luna is analyzing orbital patterns...</span>
              </div>
              <div className="flex space-x-1 mt-2">
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-800 bg-black/50">
        <div className="flex items-end space-x-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
            placeholder="Ask about price analysis, sentiment, risk, or celestial correlations..."
            className="flex-1 bg-gray-900/50 border border-gray-700 rounded-lg p-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#a3ff12]/50 resize-none"
            rows={2}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="p-3 bg-gradient-to-r from-[#a3ff12] to-purple-500 rounded-lg hover:from-purple-500 hover:to-[#a3ff12] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5 text-black" />
          </button>
        </div>
        <div className="mt-2 text-xs text-gray-500 text-center">
          Powered by OrbitAI • Combining Technical Analysis with Celestial Wisdom
        </div>
      </div>
    </div>
  )

  if (embedded) {
    return (
      <>
        {chatContent}
        <APISettings isOpen={showSettings} onClose={() => setShowSettings(false)} />
      </>
    )
  }

  return (
    <>
      <div className={`fixed ${isFullscreen ? 'inset-0' : 'bottom-4 right-4'} z-50 transition-all duration-300`}>
        <div className={`bg-gray-900/95 backdrop-blur-lg border border-[#a3ff12]/30 rounded-lg shadow-2xl shadow-[#a3ff12]/20 ${
          isFullscreen ? 'w-full h-full' : 'w-[400px] h-[600px]'
        }`}>
          {chatContent}
        </div>
      </div>
      <APISettings isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </>
  )
}