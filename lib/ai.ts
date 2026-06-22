import Anthropic from '@anthropic-ai/sdk'

let client: Anthropic | null = null

function getClient(): Anthropic | null {
  if (!client) {
    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) return null
    client = new Anthropic({ apiKey })
  }
  return client
}

export interface AIAnalysis {
  summary: string
  relevance: string
  keyRequirements: string[]
  projectType: string
  risks: string[]
  pursuitRecommendation: string
  confidenceScore: number
  winFactors: string[]
  redFlags: string[]
}

const analysisToolSchema = {
  name: 'record_opportunity_analysis',
  description: 'Record the structured analysis of a procurement opportunity.',
  input_schema: {
    type: 'object' as const,
    properties: {
      summary: { type: 'string', description: '2-3 sentence plain language summary of what is being procured.' },
      relevance: { type: 'string', description: '2-3 sentences explaining relevance to the firm capabilities.' },
      keyRequirements: { type: 'array', items: { type: 'string' }, description: 'Top 3-5 mandatory requirements.' },
      projectType: {
        type: 'string',
        enum: ['Service Design', 'UX/UI Design', 'User Research', 'Digital Transformation',
          'Change Management', 'Training', 'Content', 'Process Improvement',
          'Accessibility', 'AI Design', 'ERP Implementation', 'Other'],
      },
      risks: { type: 'array', items: { type: 'string' }, description: 'Key risks or gaps (max 3).' },
      pursuitRecommendation: { type: 'string', description: '1-2 sentence pursuit recommendation.' },
      confidenceScore: { type: 'number', description: 'Confidence in the recommendation 0-100.' },
      winFactors: { type: 'array', items: { type: 'string' }, description: 'Top reasons we could win (max 3).' },
      redFlags: { type: 'array', items: { type: 'string' }, description: 'Deal-breakers or disqualifiers (max 3).' },
    },
    required: ['summary', 'relevance', 'keyRequirements', 'projectType', 'risks',
      'pursuitRecommendation', 'confidenceScore', 'winFactors', 'redFlags'],
  },
} as const

export async function analyzeOpportunity(
  title: string,
  description: string,
  matchedTerms: string[]
): Promise<AIAnalysis | null> {
  const ai = getClient()
  if (!ai) return null

  try {
    const response = await ai.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      tools: [analysisToolSchema],
      tool_choice: { type: 'any' },
      messages: [
        {
          role: 'user',
          content: `Analyze this procurement opportunity for a Canadian government consulting firm specialising in service design, UX/UI, user research, digital transformation, change management, accessibility, content design, and AI design.

Title: ${title}

Description:
${description.slice(0, 3000)}

Matched capability keywords: ${matchedTerms.join(', ') || 'none'}

Use the record_opportunity_analysis tool to record your structured analysis. Only infer what is clearly supported by the text.`,
        },
      ],
    })

    const toolUse = response.content.find((b) => b.type === 'tool_use')
    if (!toolUse || toolUse.type !== 'tool_use') return null

    return toolUse.input as AIAnalysis
  } catch {
    return null
  }
}

// Embedding for semantic search (using text-embedding-3-small via OpenAI compat or fall through)
export async function embedText(text: string): Promise<number[] | null> {
  const ai = getClient()
  if (!ai) return null

  // Claude doesn't have embeddings — use a simple TF-IDF approximation if no embedding service
  // In production wire up a dedicated embedding endpoint (OpenAI, Cohere, Voyage, etc.)
  // This stub returns null so callers fall back to keyword search gracefully
  return null
}
