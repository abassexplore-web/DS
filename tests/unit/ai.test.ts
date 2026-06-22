import { describe, it, expect, vi, beforeEach } from 'vitest'

function makeAnthropic(messagesCreate: ReturnType<typeof vi.fn>) {
  return class MockAnthropic {
    messages = { create: messagesCreate }
  }
}

describe('analyzeOpportunity()', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
    process.env.ANTHROPIC_API_KEY = 'test-key'
  })

  it('returns null when API key is missing', async () => {
    delete process.env.ANTHROPIC_API_KEY
    vi.doMock('@anthropic-ai/sdk', () => ({ default: makeAnthropic(vi.fn()) }))
    const { analyzeOpportunity } = await import('@/lib/ai')
    expect(await analyzeOpportunity('title', 'desc', [])).toBeNull()
  })

  it('returns structured analysis from tool use response', async () => {
    const mockAnalysis = {
      summary: 'Test summary', relevance: 'High', keyRequirements: ['req1'],
      projectType: 'Service Design', risks: ['r1'], pursuitRecommendation: 'Pursue',
      confidenceScore: 85, winFactors: ['f1'], redFlags: [],
    }
    const create = vi.fn().mockResolvedValue({
      content: [{ type: 'tool_use', name: 'record_opportunity_analysis', input: mockAnalysis }],
    })
    vi.doMock('@anthropic-ai/sdk', () => ({ default: makeAnthropic(create) }))
    const { analyzeOpportunity } = await import('@/lib/ai')
    const result = await analyzeOpportunity('Cybersecurity', 'Desc', ['security'])
    expect(result).toMatchObject({ summary: 'Test summary', confidenceScore: 85 })
  })

  it('returns null when API throws', async () => {
    const create = vi.fn().mockRejectedValue(new Error('Rate limited'))
    vi.doMock('@anthropic-ai/sdk', () => ({ default: makeAnthropic(create) }))
    const { analyzeOpportunity } = await import('@/lib/ai')
    expect(await analyzeOpportunity('title', 'desc', [])).toBeNull()
  })

  it('returns null when response has no tool_use block', async () => {
    const create = vi.fn().mockResolvedValue({ content: [{ type: 'text', text: 'analysis...' }] })
    vi.doMock('@anthropic-ai/sdk', () => ({ default: makeAnthropic(create) }))
    const { analyzeOpportunity } = await import('@/lib/ai')
    expect(await analyzeOpportunity('title', 'desc', [])).toBeNull()
  })
})
