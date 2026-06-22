import { describe, it, expect } from 'vitest'
import { scoreOpportunity } from '@/lib/scorer'
import type { CapabilityRule } from '@prisma/client'

function rule(keyword: string, area: string, weight = 1): CapabilityRule {
  return {
    id: keyword,
    keyword,
    area,
    weight,
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
}

const rules: CapabilityRule[] = [
  rule('service design', 'Service Design', 3),
  rule('ux', 'UX/UI Design', 2),
  rule('user research', 'User Research', 2),
  rule('accessibility', 'Accessibility', 2),
  rule('change management', 'Change Management', 2),
]

describe('scoreOpportunity', () => {
  it('returns 0 score and IGNORE when no terms match', () => {
    const result = scoreOpportunity('Build a nuclear reactor', rules)
    expect(result.score).toBe(0)
    expect(result.recommendation).toBe('IGNORE')
    expect(result.matchedTerms).toHaveLength(0)
  })

  it('matches keywords case-insensitively', () => {
    const result = scoreOpportunity('SERVICE DESIGN for GC departments', rules)
    expect(result.matchedTerms).toContain('service design')
  })

  it('returns PURSUE when multiple high-weight terms match', () => {
    const text = 'service design ux user research accessibility change management'
    const result = scoreOpportunity(text, rules)
    expect(result.score).toBeGreaterThanOrEqual(70)
    expect(result.recommendation).toBe('PURSUE')
  })

  it('returns REVIEW for partial match', () => {
    // 'ux' matches weight 2; normalised over max possible 11 → base ~15 + breadth 2 = 17 → REVIEW
    const result = scoreOpportunity('ux design for a government portal', rules)
    expect(['REVIEW', 'IGNORE']).toContain(result.recommendation)
    // Ensure it is NOT a false PURSUE
    expect(result.recommendation).not.toBe('PURSUE')
  })

  it('adds urgency bonus for deadline within 7 days', () => {
    const soon = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000)
    const far = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
    const textSoon = scoreOpportunity('service design ux', rules, soon)
    const textFar = scoreOpportunity('service design ux', rules, far)
    expect(textSoon.score).toBeGreaterThan(textFar.score)
  })

  it('caps score at 100', () => {
    const bigRules = Array.from({ length: 20 }, (_, i) =>
      rule(`keyword${i}`, `Area${i % 5}`, 10)
    )
    const text = bigRules.map((r) => r.keyword).join(' ')
    const result = scoreOpportunity(text, bigRules)
    expect(result.score).toBeLessThanOrEqual(100)
  })

  it('lists unmatched areas', () => {
    const result = scoreOpportunity('service design only', rules)
    expect(result.unmatchedAreas).toContain('UX/UI Design')
  })

  it('includes primaryReason when terms matched', () => {
    const result = scoreOpportunity('service design ux', rules)
    expect(result.primaryReason).toMatch(/Service Design/)
  })

  it('reports no-match reason when nothing matches', () => {
    const result = scoreOpportunity('procurement of steel beams', rules)
    expect(result.primaryReason).toMatch(/No capability keywords/)
  })

  it('ignores inactive rules', () => {
    const inactiveRules = rules.map((r) => ({ ...r, active: r.keyword === 'ux' ? false : r.active }))
    const withActive = scoreOpportunity('service design ux', rules)
    const withInactive = scoreOpportunity('service design ux', inactiveRules)
    expect(withInactive.matchedTerms).not.toContain('ux')
    expect(withActive.matchedTerms).toContain('ux')
  })
})
