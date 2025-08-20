import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { LUNA_AI_SYSTEM_PROMPT } from '@/lib/luna-ai-prompt'
import { FreeCryptoService } from '@/lib/free-crypto-service'
import { 
  getCurrentPlanetaryPositions, 
  getMoonPhase, 
  isMercuryRetrograde,
  getCryptoCorrelation,
  calculateAspects 
} from '@/lib/astro-calculations'

// Initialize OpenAI with server-side API key
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

const cryptoService = new FreeCryptoService()

export async function POST(request: NextRequest) {
  try {
    const { message, context } = await request.json()

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }

    // Check if server API key is configured
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'Server API key not configured. Please contact administrator.' },
        { status: 500 }
      )
    }

    // Fetch real-time data
    const [cryptoData, planetaryPositions] = await Promise.all([
      cryptoService.getTopCryptocurrencies(10),
      Promise.resolve(getCurrentPlanetaryPositions())
    ])

    const moonPhase = getMoonPhase()
    const mercuryRetrograde = isMercuryRetrograde()
    const aspects = calculateAspects(planetaryPositions)
    const cryptoCorrelation = getCryptoCorrelation(planetaryPositions)

    // Build context for Luna AI
    const contextData = `
      Current Market Data:
      ${cryptoData.map((c: any) => `${c.symbol}: $${c.price.toFixed(2)} (${c.change24h > 0 ? '+' : ''}${c.change24h.toFixed(2)}%)`).join('\n')}
      
      Celestial Conditions:
      - Moon Phase: ${moonPhase.phase} (${(moonPhase.illumination * 100).toFixed(0)}% illuminated)
      - Mercury: ${mercuryRetrograde ? 'Retrograde ⚠️' : 'Direct'}
      - Dominant Aspects: ${aspects.slice(0, 3).map(a => `${a.planet1}-${a.planet2} ${a.type}`).join(', ')}
      - Market Energy: Bullish ${cryptoCorrelation.bullish}% | Bearish ${cryptoCorrelation.bearish}%
      - Volatility Index: ${cryptoCorrelation.volatility}%
      - Recommendation: ${cryptoCorrelation.recommendation}
    `

    // Prepare messages for OpenAI
    const messages = [
      { role: 'system' as const, content: LUNA_AI_SYSTEM_PROMPT },
      { role: 'system' as const, content: `Current celestial and market context:\n${contextData}` },
      { role: 'user' as const, content: message }
    ]

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: messages,
      temperature: 0.7,
      max_tokens: 1000,
      presence_penalty: 0.6,
      frequency_penalty: 0.5,
    })

    const responseMessage = completion.choices[0]?.message?.content || 'No response generated'

    return NextResponse.json({
      message: responseMessage,
      data: {
        cryptoData,
        celestialData: {
          moonPhase,
          mercuryRetrograde,
          aspects: aspects.slice(0, 5),
          correlation: cryptoCorrelation
        }
      }
    })
  } catch (error: any) {
    console.error('Chat API error:', error)
    
    // Handle specific OpenAI errors
    if (error?.error?.code === 'invalid_api_key') {
      return NextResponse.json(
        { error: 'Server API key is invalid. Please contact administrator.' },
        { status: 401 }
      )
    }
    
    if (error?.error?.code === 'rate_limit_exceeded') {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again in a moment.' },
        { status: 429 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to process message. Please try again.' },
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