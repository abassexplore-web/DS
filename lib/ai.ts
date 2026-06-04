import Anthropic from '@anthropic-ai/sdk'

let client: Anthropic | null = null

function getClient() {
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
}

export async function analyzeOpportunity(
  title: string,
  description: string,
  matchedTerms: string[]
): Promise<AIAnalysis | null> {
  const ai = getClient()
  if (!ai) return null

  const prompt = `You are analyzing a procurement opportunity for a consulting firm specializing in service design, UX/UI, user research, digital transformation, change management, accessibility, content design, facilitation, and AI design.

Opportunity Title: ${title}

Opportunity Description:
${description.slice(0, 3000)}

Matched capability keywords: ${matchedTerms.join(', ') || 'none'}

Analyze this opportunity and respond in valid JSON with exactly this structure:
{
  "summary": "2-3 sentence plain language summary of what is being procured",
  "relevance": "2-3 sentences explaining why this is or isn't relevant to the firm's capabilities",
  "keyRequirements": ["requirement 1", "requirement 2", "requirement 3"],
  "projectType": "one of: Service Design | UX/UI Design | User Research | Digital Transformation | Change Management | Training | Content | Process Improvement | Accessibility | AI Design | ERP Implementation | Other",
  "risks": ["risk or gap 1", "risk or gap 2"],
  "pursuitRecommendation": "1-2 sentence pursuit recommendation"
}

Rules:
- Do not hallucinate. Only infer what is clearly supported by the text.
- If information is missing, use "unknown" or omit from arrays.
- Keep each field concise and actionable.`

  try {
    const response = await ai.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) return null

    const parsed = JSON.parse(jsonMatch[0]) as AIAnalysis
    return parsed
  } catch {
    return null
  }
}
