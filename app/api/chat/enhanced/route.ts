import { NextRequest, NextResponse } from 'next/server'
import { LUNA_AI_SYSTEM_PROMPT, LUNA_AI_CONTEXT_ENHANCER } from '@/lib/luna-ai-prompt'

// This route securely handles OpenAI API calls server-side
export async function POST(request: NextRequest) {
  try {
    const { message, context } = await request.json()

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }

    const openAIKey = process.env.OPENAI_API_KEY

    if (!openAIKey || openAIKey === 'your_openai_api_key_here') {
      // If no OpenAI key, return a message suggesting to set it up
      return NextResponse.json({
        id: `msg_${Date.now()}`,
        role: 'assistant',
        content: `I can provide real-time cryptocurrency data and analysis! However, for enhanced AI responses, please set your OpenAI API key in the .env.local file.

Current capabilities without OpenAI:
• Real-time crypto prices ✓
• Technical indicators (RSI, MACD, etc.) ✓
• Fear & Greed Index ✓
• Basic market analysis ✓

To enable AI-powered responses:
1. Add your OpenAI API key to .env.local
2. Restart your development server`,
        timestamp: new Date()
      })
    }

    // Call OpenAI API with the key from environment
    const openAIResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${openAIKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: LUNA_AI_SYSTEM_PROMPT + '\n\n' + LUNA_AI_CONTEXT_ENHANCER(context?.marketData, context?.celestialData)
          },
          {
            role: 'user',
            content: message
          }
        ],
        temperature: 0.7,
        max_tokens: 1500
      })
    })

    if (!openAIResponse.ok) {
      const error = await openAIResponse.text()
      console.error('OpenAI API error:', error)
      
      return NextResponse.json({
        id: `msg_${Date.now()}`,
        role: 'assistant',
        content: 'I encountered an error with the AI service. However, I can still provide real-time market data and technical analysis. What would you like to know about cryptocurrency prices or indicators?',
        timestamp: new Date()
      })
    }

    const data = await openAIResponse.json()
    
    return NextResponse.json({
      id: `msg_${Date.now()}`,
      role: 'assistant',
      content: data.choices[0].message.content,
      timestamp: new Date(),
      metadata: context
    })

  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { 
        error: 'Failed to process message',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

// Handle OPTIONS for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}