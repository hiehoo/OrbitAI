"use client"

import { useState } from "react"
import { MessageCircle, X, Sparkles } from "lucide-react"
import LunaChatEnhanced from "./luna-chat-enhanced"
import '../styles/chat.css'

export default function ChatButton() {
  const [isChatOpen, setIsChatOpen] = useState(false)

  return (
    <>
      {/* Enhanced Floating Chat Button */}
      {!isChatOpen && (
        <button
          onClick={() => setIsChatOpen(true)}
          className="fixed bottom-6 right-6 z-40 group cosmic-glow"
        >
          <div className="relative">
            {/* Orbital rings animation */}
            <div className="absolute inset-0 rounded-full orbit-spin opacity-30">
              <div className="absolute inset-2 border-2 border-[#a3ff12] rounded-full"></div>
              <div className="absolute inset-4 border border-purple-500 rounded-full"></div>
            </div>
            
            {/* Pulse animation */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#a3ff12] to-purple-500 rounded-full blur-lg opacity-75 group-hover:opacity-100 transition-opacity animate-pulse"></div>
            
            {/* Button */}
            <div className="relative bg-gradient-to-r from-[#a3ff12] to-purple-500 p-4 rounded-full shadow-lg hover:shadow-2xl transition-all transform hover:scale-110">
              <MessageCircle className="w-6 h-6 text-black" />
            </div>
            
            {/* Celestial Badge */}
            <div className="absolute -top-2 -right-2 bg-gradient-to-r from-purple-500 to-[#a3ff12] text-black text-xs rounded-full w-8 h-8 flex items-center justify-center animate-bounce font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          
          {/* Enhanced Tooltip */}
          <div className="absolute bottom-full right-0 mb-3 px-4 py-2 bg-gray-900/95 backdrop-blur-lg border border-[#a3ff12]/30 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap shadow-lg">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-[#a3ff12]" />
              <span>Chat with Luna AI - Orbital Oracle</span>
            </div>
          </div>
        </button>
      )}

      {/* Enhanced Chat Window */}
      <LunaChatEnhanced isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </>
  )
}