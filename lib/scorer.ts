import { CapabilityRule, Recommendation } from '@prisma/client'

export interface ScoreResult {
  score: number
  primaryReason: string
  matchedTerms: string[]
  unmatchedAreas: string[]
  recommendation: Recommendation
}

export function scoreOpportunity(
  text: string,
  rules: CapabilityRule[],
  deadlineDate?: Date | null
): ScoreResult {
  const normalizedText = text.toLowerCase()
  const matchedTerms: string[] = []
  const matchedAreas = new Set<string>()
  const allAreas = new Set(rules.map((r) => r.area))

  let rawScore = 0
  let maxPossibleBonus = 0

  for (const rule of rules) {
    if (!rule.active) continue
    const term = rule.keyword.toLowerCase()
    if (normalizedText.includes(term)) {
      matchedTerms.push(rule.keyword)
      rawScore += rule.weight
      matchedAreas.add(rule.area)
    }
    maxPossibleBonus += rule.weight
  }

  // Normalize to 0–80 base
  const baseScore = maxPossibleBonus > 0
    ? Math.min(80, Math.round((rawScore / Math.min(maxPossibleBonus, 15)) * 80))
    : 0

  // Deadline urgency bonus (up to 10 pts)
  let urgencyBonus = 0
  if (deadlineDate) {
    const daysUntilDeadline = Math.ceil(
      (deadlineDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    )
    if (daysUntilDeadline > 0 && daysUntilDeadline <= 7) urgencyBonus = 10
    else if (daysUntilDeadline <= 14) urgencyBonus = 7
    else if (daysUntilDeadline <= 30) urgencyBonus = 5
    else if (daysUntilDeadline <= 60) urgencyBonus = 3
  }

  // Breadth bonus: multiple areas covered (up to 10 pts)
  const breadthBonus = Math.min(10, matchedAreas.size * 2)

  const score = Math.min(100, baseScore + urgencyBonus + breadthBonus)

  const unmatchedAreas = [...allAreas].filter((a) => !matchedAreas.has(a)).slice(0, 5)

  let recommendation: Recommendation
  if (score >= 70) recommendation = 'PURSUE'
  else if (score >= 40) recommendation = 'REVIEW'
  else recommendation = 'IGNORE'

  let primaryReason: string
  if (matchedTerms.length === 0) {
    primaryReason = 'No capability keywords matched in this opportunity.'
  } else {
    const topArea = [...matchedAreas][0]
    primaryReason = `Strong alignment with ${topArea}. Matched ${matchedTerms.length} keyword${matchedTerms.length > 1 ? 's' : ''} across ${matchedAreas.size} capability area${matchedAreas.size > 1 ? 's' : ''}.`
  }

  return { score, primaryReason, matchedTerms, unmatchedAreas, recommendation }
}
