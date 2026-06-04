import { prisma } from './prisma'
import { scoreOpportunity } from './scorer'
import { analyzeOpportunity } from './ai'
import { sendOpportunityNotification } from './notifier'
import { scrapeSource } from './scraper'
import { BidSource } from '@prisma/client'

export async function processSource(source: BidSource): Promise<{
  scanned: number
  newOpportunities: number
  errors: string[]
}> {
  const errors: string[] = []
  let scanned = 0
  let newOpportunities = 0

  try {
    const scraped = await scrapeSource(source.type, source.url)
    scanned = scraped.length

    const [rules, thresholdSetting] = await Promise.all([
      prisma.capabilityRule.findMany({ where: { active: true } }),
      prisma.setting.findUnique({ where: { key: 'scoring_threshold' } }),
    ])

    const threshold = parseInt(thresholdSetting?.value || '60')

    for (const item of scraped) {
      // Deduplication
      const existing = await prisma.opportunity.findUnique({
        where: { dedupHash: item.dedupHash },
      })

      if (existing) {
        await prisma.opportunity.update({
          where: { id: existing.id },
          data: { lastCheckedAt: new Date() },
        })
        continue
      }

      // Score the opportunity
      const fullText = `${item.title} ${item.description}`
      const scoreResult = scoreOpportunity(fullText, rules, item.deadline)

      // Create opportunity
      const opportunity = await prisma.opportunity.create({
        data: {
          title: item.title,
          description: item.description,
          sourceId: source.id,
          sourceUrl: item.sourceUrl,
          publishedAt: item.publishedAt,
          deadline: item.deadline,
          organization: item.organization,
          location: item.location,
          category: item.category,
          rawContent: item.rawContent,
          dedupHash: item.dedupHash,
          status: 'NEW',
        },
      })

      newOpportunities++

      // AI analysis (best-effort)
      let aiAnalysis = null
      const aiEnabledSetting = await prisma.setting.findUnique({ where: { key: 'ai_enabled' } })
      if (aiEnabledSetting?.value === 'true') {
        aiAnalysis = await analyzeOpportunity(
          item.title,
          item.description,
          scoreResult.matchedTerms
        )
      }

      // Save match result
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

      // Notify if above threshold
      if (scoreResult.score >= threshold) {
        const fullOpportunity = await prisma.opportunity.findUnique({
          where: { id: opportunity.id },
          include: { matchResult: true },
        })
        if (fullOpportunity) {
          await sendOpportunityNotification(fullOpportunity)
        }
      }
    }

    // Update source status
    await prisma.bidSource.update({
      where: { id: source.id },
      data: {
        lastCheckedAt: new Date(),
        lastStatus: `OK — ${newOpportunities} new of ${scanned} scanned`,
        errorCount: 0,
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    errors.push(message)
    console.error(`[Processor] Error processing source ${source.name}:`, message)

    await prisma.bidSource.update({
      where: { id: source.id },
      data: {
        lastCheckedAt: new Date(),
        lastStatus: `ERROR: ${message.slice(0, 200)}`,
        errorCount: { increment: 1 },
      },
    })
  }

  return { scanned, newOpportunities, errors }
}

export async function runScanAll(): Promise<void> {
  const scanEnabled = await prisma.setting.findUnique({ where: { key: 'scan_enabled' } })
  if (scanEnabled?.value !== 'true') {
    console.log('[Scanner] Scanning disabled.')
    return
  }

  const sources = await prisma.bidSource.findMany({ where: { enabled: true } })
  console.log(`[Scanner] Starting scan of ${sources.length} sources`)

  for (const source of sources) {
    console.log(`[Scanner] Processing: ${source.name}`)
    await processSource(source)
  }

  console.log('[Scanner] Scan complete')
}
