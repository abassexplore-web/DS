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

    // Fetch all config once upfront — not inside the per-item loop
    const [rules, thresholdSetting, aiEnabledSetting] = await Promise.all([
      prisma.capabilityRule.findMany({ where: { active: true } }),
      prisma.setting.findUnique({ where: { key: 'scoring_threshold' } }),
      prisma.setting.findUnique({ where: { key: 'ai_enabled' } }),
    ])

    const threshold = parseInt(thresholdSetting?.value ?? '60')
    const aiEnabled = aiEnabledSetting?.value === 'true'

    // Batch dedup check — one query instead of N
    const hashes = scraped.map((i) => i.dedupHash)
    const existing = await prisma.opportunity.findMany({
      where: { dedupHash: { in: hashes } },
      select: { dedupHash: true, id: true },
    })
    const existingHashes = new Set(existing.map((e) => e.dedupHash))

    if (existing.length > 0) {
      await prisma.opportunity.updateMany({
        where: { dedupHash: { in: existing.map((e) => e.dedupHash) } },
        data: { lastCheckedAt: new Date() },
      })
    }

    const newItems = scraped.filter((i) => !existingHashes.has(i.dedupHash))

    for (const item of newItems) {
      const fullText = `${item.title} ${item.description}`
      const scoreResult = scoreOpportunity(fullText, rules, item.deadline)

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

      const aiAnalysis = aiEnabled
        ? await analyzeOpportunity(item.title, item.description, scoreResult.matchedTerms)
        : null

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
          aiKeyRequirements: aiAnalysis?.keyRequirements ?? [],
          aiProjectType: aiAnalysis?.projectType,
          aiRisks: aiAnalysis?.risks ?? [],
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
    }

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
