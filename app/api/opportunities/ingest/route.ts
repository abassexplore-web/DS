import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { scoreOpportunity } from '@/lib/scorer'
import { analyzeOpportunity } from '@/lib/ai'
import { sendOpportunityNotification } from '@/lib/notifier'
import crypto from 'crypto'

export async function POST(req: Request) {
  const body = await req.json()
  const { title, description, sourceUrl, organization, location, category, publishedAt, deadline, sourceId } = body

  if (!title || !description) {
    return NextResponse.json({ error: 'title and description are required' }, { status: 400 })
  }

  const dedupHash = crypto
    .createHash('sha256')
    .update(`${title.trim().toLowerCase()}::${(sourceUrl || '').trim().toLowerCase()}`)
    .digest('hex')
    .slice(0, 64)

  const existing = await prisma.opportunity.findUnique({ where: { dedupHash } })
  if (existing) {
    return NextResponse.json({ message: 'Duplicate', id: existing.id }, { status: 200 })
  }

  // Get the manual source or first source
  let finalSourceId = sourceId
  if (!finalSourceId) {
    const manual = await prisma.bidSource.findFirst({ where: { type: 'MANUAL' } })
    if (!manual) {
      const created = await prisma.bidSource.create({
        data: { name: 'Manual Entry', url: 'manual', type: 'MANUAL' },
      })
      finalSourceId = created.id
    } else {
      finalSourceId = manual.id
    }
  }

  const [rules, thresholdSetting, aiEnabledSetting] = await Promise.all([
    prisma.capabilityRule.findMany({ where: { active: true } }),
    prisma.setting.findUnique({ where: { key: 'scoring_threshold' } }),
    prisma.setting.findUnique({ where: { key: 'ai_enabled' } }),
  ])

  const threshold = parseInt(thresholdSetting?.value || '60')
  const deadlineDate = deadline ? new Date(deadline) : undefined
  const scoreResult = scoreOpportunity(`${title} ${description}`, rules, deadlineDate)

  const opportunity = await prisma.opportunity.create({
    data: {
      title,
      description,
      sourceId: finalSourceId,
      sourceUrl: sourceUrl || 'manual',
      organization,
      location,
      category,
      publishedAt: publishedAt ? new Date(publishedAt) : undefined,
      deadline: deadlineDate,
      dedupHash,
      rawContent: description,
    },
  })

  let aiAnalysis = null
  if (aiEnabledSetting?.value === 'true') {
    aiAnalysis = await analyzeOpportunity(title, description, scoreResult.matchedTerms)
  }

  await prisma.matchResult.create({
    data: {
      opportunityId: opportunity.id,
      score: scoreResult.score,
      primaryReason: scoreResult.primaryReason,
      matchedTerms: scoreResult.matchedTerms,
      unmatchedAreas: scoreResult.unmatchedAreas,
      recommendation: scoreResult.recommendation,
      aiSummary: aiAnalysis?.summary,
      aiRelevance: aiAnalysis?.relevance,
      aiKeyRequirements: aiAnalysis?.keyRequirements || [],
      aiProjectType: aiAnalysis?.projectType,
      aiRisks: aiAnalysis?.risks || [],
      aiPursuit: aiAnalysis?.pursuitRecommendation,
    },
  })

  if (scoreResult.score >= threshold) {
    const full = await prisma.opportunity.findUnique({
      where: { id: opportunity.id },
      include: { matchResult: true },
    })
    if (full) await sendOpportunityNotification(full)
  }

  return NextResponse.json({ id: opportunity.id, score: scoreResult.score }, { status: 201 })
}
