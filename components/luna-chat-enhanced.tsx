"use client"

import { useState, useRef, useEffect } from "react"
import { Send, Sparkles, TrendingUp, Brain, Shield, Moon, X, Maximize2, Minimize2, Copy, Check, Bot, User, Zap, Star, Sun } from "lucide-react"
import { type Message } from "@/lib/chat-service"
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import rehypeRaw from 'rehype-raw'
import 'highlight.js/styles/tokyo-night-dark.css'

interface LunaChatEnhancedProps {
  isOpen?: boolean
  onClose?: () => void
  embedded?: boolean
}

// Custom components for markdown rendering
const MarkdownComponents = {
  h1: ({ children }: any) => (
    <h1 className="text-2xl font-bold text-[#a3ff12] mb-4 mt-2 border-b border-[#a3ff12]/30 pb-2">
      {children}
    </h1>
  ),
  h2: ({ children }: any) => (
    <h2 className="text-xl font-bold text-purple-400 mb-3 mt-2">
      {children}
    </h2>
  ),
  h3: ({ children }: any) => (
    <h3 className="text-lg font-semibold text-[#a3ff12] mb-2 mt-2">
      {children}
    </h3>
  ),
  p: ({ children }: any) => (
    <p className="text-gray-200 mb-3 leading-relaxed">
      {children}
    </p>
  ),
  ul: ({ children }: any) => (
    <ul className="list-none space-y-2 mb-3 ml-2">
      {children}
    </ul>
  ),
  li: ({ children }: any) => (
    <li className="flex items-start">
      <span className="text-[#a3ff12] mr-2 mt-1">→</span>
      <span className="text-gray-200">{children}</span>
    </li>
  ),
  strong: ({ children }: any) => (
    <strong className="font-bold text-[#a3ff12]">{children}</strong>
  ),
  em: ({ children }: any) => (
    <em className="italic text-purple-400">{children}</em>
  ),
  code: ({ inline, children }: any) => {
    if (inline) {
      return (
        <code className="px-1.5 py-0.5 bg-gray-800 text-[#a3ff12] rounded text-sm font-mono">
          {children}
        </code>
      )
    }
    return (
      <code className="block p-4 bg-gray-900 rounded-lg text-gray-300 font-mono text-sm overflow-x-auto">
        {children}
      </code>
    )
  },
  pre: ({ children }: any) => (
    <pre className="mb-3 rounded-lg overflow-hidden">
      {children}
    </pre>
  ),
  blockquote: ({ children }: any) => (
    <blockquote className="border-l-4 border-purple-500 pl-4 my-3 italic text-gray-300">
      {children}
    </blockquote>
  ),
  table: ({ children }: any) => (
    <div className="overflow-x-auto mb-3">
      <table className="min-w-full border border-gray-700">
        {children}
      </table>
    </div>
  ),
  th: ({ children }: any) => (
    <th className="border border-gray-700 px-3 py-2 bg-gray-800 text-[#a3ff12] text-left">
      {children}
    </th>
  ),
  td: ({ children }: any) => (
    <td className="border border-gray-700 px-3 py-2 text-gray-200">
      {children}
    </td>
  ),
  a: ({ href, children }: any) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:text-purple-300 underline">
      {children}
    </a>
  ),
  hr: () => (
    <hr className="my-4 border-gray-700" />
  ),
}

export default function LunaChatEnhanced({ isOpen = true, onClose, embedded = false }: LunaChatEnhancedProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `# 🌙 Welcome to Luna AI - Your Orbital Trading Oracle

I am your **celestial navigator** through the cryptocurrency cosmos, where ancient wisdom meets algorithmic precision.

## What I Can Divine For You:

### 📊 **Market Analysis**
- Real-time price oracles with **technical indicators**
- RSI, MACD, Bollinger Bands aligned with **planetary cycles**
- Support/resistance levels at **cosmic boundaries**

### 🔮 **Celestial Correlations**
- **Moon phase** impact on volatility (currently Waxing Gibbous)
- **Mercury retrograde** warnings for trade execution
- **Planetary aspects** as market energy indicators

### 💫 **Unique Insights**
- **Bitcoin** → Ruled by Uranus (disruption)
- **Ethereum** → Mercury's domain (communication)
- **Meme coins** → Neptune's illusions

### ⚡ Quick Commands:
- "Analyze BTC with cosmic patterns"
- "Check if Mercury is retrograde"
- "Moon phase trading strategy"
- "Risk assessment for $10k position"

> *"As above, so below - as in the cosmos, so in the markets"*

---

💡 **Tip**: Real-time data works automatically! Add OpenAI key in settings (⚙️) for enhanced cosmic insights.

How may I illuminate your trading path today?`,
      timestamp: new Date()
    }
  ])
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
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
      // Use server-side API endpoint - no user API key needed
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: input,
          context: messages.slice(-5).map(m => ({
            role: m.role,
            content: m.content
          }))
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to get response')
      }

      const data = await response.json()
      
      const assistantMessage: Message = {
        id: `assistant_${Date.now()}`,
        role: "assistant",
        content: data.message,
        timestamp: new Date(),
        analysis: data.data?.celestialData ? {
          moonPhase: data.data.celestialData.moonPhase,
          mercuryRetrograde: data.data.celestialData.mercuryRetrograde,
          sentiment: data.data.celestialData.correlation,
          riskLevel: data.data.celestialData.correlation.volatility > 70 ? 'high' : 
                    data.data.celestialData.correlation.volatility > 40 ? 'medium' : 'low'
        } : undefined
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error: any) {
      console.error("Error processing message:", error)
      setMessages(prev => [...prev, {
        id: `error_${Date.now()}`,
        role: "assistant",
        content: error.message.includes('Rate limit') 
          ? "⚠️ The cosmic oracle is overwhelmed with requests. Please wait a moment before trying again."
          : "I apologize, but I'm having trouble connecting to the celestial realm. Please try again.",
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

  // Copy message to clipboard
  const handleCopy = (content: string, messageId: string) => {
    navigator.clipboard.writeText(content)
    setCopiedId(messageId)
    setTimeout(() => setCopiedId(null), 2000)
  }

  if (!isOpen && !embedded) return null

  const chatContent = (
    <div className={`flex flex-col h-full ${embedded ? '' : 'max-h-[800px]'} bg-gradient-to-b from-gray-900/95 to-black/95`}>
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-[#a3ff12]/20 via-purple-500/20 to-blue-500/20 p-4 border-b border-[#a3ff12]/30 backdrop-blur-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#a3ff12] to-purple-500 flex items-center justify-center animate-pulse">
                <Moon className="w-7 h-7 text-black" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-gray-900"></div>
            </div>
            <div>
              <h3 className="font-bold text-[#a3ff12] text-lg flex items-center">
                Luna AI 
                <span className="ml-2 text-xs px-2 py-0.5 bg-purple-500/20 rounded-full text-purple-300">
                  Orbital Oracle
                </span>
              </h3>
              <p className="text-xs text-gray-400 flex items-center">
                <Sparkles className="w-3 h-3 mr-1" />
                Celestial Trading Intelligence Online
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {!embedded && (
              <>
                <button
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                  title="Toggle Fullscreen"
                >
                  {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
                </button>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                  title="Close Chat"
                >
                  <X className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Enhanced Quick Actions */}
      <div className="p-3 border-b border-gray-800 bg-gradient-to-r from-gray-900/50 to-gray-800/50">
        <div className="flex items-center space-x-2 mb-2">
          <Zap className="w-4 h-4 text-yellow-500" />
          <span className="text-xs text-gray-400">Quick Cosmic Queries</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleQuickAction("Analyze BTC with current moon phase and technical indicators")}
            className="px-3 py-1.5 text-xs bg-gradient-to-r from-[#a3ff12]/10 to-[#a3ff12]/5 border border-[#a3ff12]/30 rounded-full hover:border-[#a3ff12]/50 transition-all flex items-center space-x-1 group"
          >
            <TrendingUp className="w-3 h-3 group-hover:scale-110 transition-transform" />
            <span>BTC Analysis</span>
          </button>
          <button
            onClick={() => handleQuickAction("Is Mercury in retrograde? How does it affect crypto?")}
            className="px-3 py-1.5 text-xs bg-gradient-to-r from-purple-500/10 to-purple-500/5 border border-purple-500/30 rounded-full hover:border-purple-500/50 transition-all flex items-center space-x-1 group"
          >
            <Star className="w-3 h-3 group-hover:rotate-180 transition-transform" />
            <span>Mercury Status</span>
          </button>
          <button
            onClick={() => handleQuickAction("What's the current lunar trading strategy?")}
            className="px-3 py-1.5 text-xs bg-gradient-to-r from-blue-500/10 to-blue-500/5 border border-blue-500/30 rounded-full hover:border-blue-500/50 transition-all flex items-center space-x-1 group"
          >
            <Moon className="w-3 h-3 group-hover:scale-110 transition-transform" />
            <span>Moon Strategy</span>
          </button>
          <button
            onClick={() => handleQuickAction("Calculate cosmic risk for $10,000 ETH position")}
            className="px-3 py-1.5 text-xs bg-gradient-to-r from-yellow-500/10 to-yellow-500/5 border border-yellow-500/30 rounded-full hover:border-yellow-500/50 transition-all flex items-center space-x-1 group"
          >
            <Shield className="w-3 h-3 group-hover:scale-110 transition-transform" />
            <span>Risk Oracle</span>
          </button>
        </div>
      </div>

      {/* Enhanced Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-transparent to-black/30">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
          >
            <div
              className={`max-w-[85%] ${
                message.role === 'user'
                  ? 'order-2'
                  : 'order-1'
              }`}
            >
              {/* Message Header */}
              <div className={`flex items-center space-x-2 mb-2 ${
                message.role === 'user' ? 'justify-end' : 'justify-start'
              }`}>
                <div className={`flex items-center space-x-2 ${
                  message.role === 'user' ? 'flex-row-reverse' : ''
                }`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    message.role === 'user' 
                      ? 'bg-gradient-to-br from-blue-500 to-purple-500' 
                      : 'bg-gradient-to-br from-[#a3ff12] to-purple-500'
                  }`}>
                    {message.role === 'user' ? (
                      <User className="w-5 h-5 text-white" />
                    ) : (
                      <Bot className="w-5 h-5 text-black" />
                    )}
                  </div>
                  <span className="text-xs text-gray-400 font-medium">
                    {message.role === 'user' ? 'You' : 'Luna AI'}
                  </span>
                  <span className="text-xs text-gray-500">
                    {message.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              </div>

              {/* Message Content */}
              <div
                className={`relative group ${
                  message.role === 'user'
                    ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30'
                    : 'bg-gradient-to-r from-gray-800/50 to-gray-900/50 border border-gray-700'
                } rounded-2xl p-4 shadow-lg hover:shadow-xl transition-shadow`}
              >
                {/* Copy Button */}
                <button
                  onClick={() => handleCopy(message.content, message.id)}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-white/10 rounded-lg"
                  title="Copy message"
                >
                  {copiedId === message.id ? (
                    <Check className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4 text-gray-400" />
                  )}
                </button>

                {/* Markdown Content */}
                <div className="prose prose-invert max-w-none">
                  {message.role === 'user' ? (
                    <p className="text-gray-200 m-0">{message.content}</p>
                  ) : (
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      rehypePlugins={[rehypeHighlight, rehypeRaw]}
                      components={MarkdownComponents}
                    >
                      {message.content}
                    </ReactMarkdown>
                  )}
                </div>

                {/* Metadata */}
                {message.metadata && (
                  <div className="mt-3 pt-3 border-t border-gray-700">
                    <div className="flex flex-wrap gap-2">
                      {message.metadata.analysis && (
                        <span className="text-xs px-2 py-1 bg-[#a3ff12]/10 text-[#a3ff12] rounded-full">
                          📊 Analysis Ready
                        </span>
                      )}
                      {message.metadata.celestial && (
                        <span className="text-xs px-2 py-1 bg-purple-500/10 text-purple-400 rounded-full">
                          🌙 Celestial Data
                        </span>
                      )}
                      {message.metadata.sentiment && (
                        <span className="text-xs px-2 py-1 bg-blue-500/10 text-blue-400 rounded-full">
                          💭 Sentiment Analysis
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        
        {/* Enhanced Typing Indicator */}
        {isTyping && (
          <div className="flex justify-start animate-fadeIn">
            <div className="max-w-[85%]">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#a3ff12] to-purple-500 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-black" />
                </div>
                <span className="text-xs text-gray-400 font-medium">Luna AI</span>
              </div>
              <div className="bg-gradient-to-r from-gray-800/50 to-gray-900/50 border border-gray-700 rounded-2xl p-4">
                <div className="flex items-center space-x-3">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-[#a3ff12] rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                  <span className="text-sm text-gray-400 italic">Consulting the cosmic oracle...</span>
                  <Sun className="w-4 h-4 text-yellow-500 animate-spin" />
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Enhanced Input Area */}
      <div className="p-4 border-t border-gray-800 bg-gradient-to-r from-gray-900/90 to-black/90 backdrop-blur-lg">
        <div className="flex items-end space-x-3">
          <div className="flex-1 relative">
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
              placeholder="Ask about cosmic patterns, market cycles, or celestial trading wisdom..."
              className="w-full bg-gray-800/50 border border-gray-700 rounded-xl p-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#a3ff12]/50 focus:shadow-[0_0_20px_rgba(163,255,18,0.2)] resize-none transition-all"
              rows={3}
            />
            <div className="absolute bottom-2 right-2 text-xs text-gray-500">
              Press Enter to send • Shift+Enter for new line
            </div>
          </div>
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="p-3 bg-gradient-to-r from-[#a3ff12] to-purple-500 rounded-xl hover:from-purple-500 hover:to-[#a3ff12] transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95 shadow-lg"
          >
            <Send className="w-5 h-5 text-black" />
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center space-x-4 text-xs text-gray-500">
            <span className="flex items-center">
              <Moon className="w-3 h-3 mr-1" />
              Waxing Gibbous
            </span>
            <span className="flex items-center">
              <Star className="w-3 h-3 mr-1" />
              Mercury Direct
            </span>
            <span className="flex items-center">
              <Sun className="w-3 h-3 mr-1" />
              Jupiter Ascending
            </span>
          </div>
          <span className="text-xs text-gray-500">
            Powered by OrbitAI • Cosmic Intelligence
          </span>
        </div>
      </div>
    </div>
  )

  if (embedded) {
    return chatContent
  }

  return (
    <div className={`fixed ${isFullscreen ? 'inset-0' : 'bottom-4 right-4'} z-50 transition-all duration-300`}>
      <div className={`backdrop-blur-xl border border-[#a3ff12]/30 rounded-2xl shadow-2xl shadow-[#a3ff12]/20 overflow-hidden ${
        isFullscreen ? 'w-full h-full' : 'w-[500px] h-[700px]'
      }`}>
        {chatContent}
      </div>
    </div>
  )
}