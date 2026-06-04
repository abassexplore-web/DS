import * as cheerio from 'cheerio'
import Parser from 'rss-parser'
import crypto from 'crypto'

export interface ScrapedOpportunity {
  title: string
  description: string
  sourceUrl: string
  publishedAt?: Date
  deadline?: Date
  organization?: string
  location?: string
  category?: string
  rawContent: string
  dedupHash: string
}

const rssParser = new Parser({
  timeout: 15000,
  headers: { 'User-Agent': 'BidIntelligence/1.0' },
})

function generateHash(title: string, url: string): string {
  return crypto
    .createHash('sha256')
    .update(`${title.trim().toLowerCase()}::${url.trim().toLowerCase()}`)
    .digest('hex')
    .slice(0, 64)
}

function extractDeadline(text: string): Date | undefined {
  // Common deadline patterns
  const patterns = [
    /(?:closing|deadline|due|submission)\s*(?:date|by)?[:\s]+([A-Za-z]+\s+\d{1,2},?\s+\d{4})/gi,
    /(?:closing|deadline|due|submission)\s*(?:date|by)?[:\s]+(\d{4}-\d{2}-\d{2})/gi,
    /(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})/g,
  ]

  for (const pattern of patterns) {
    const match = text.match(pattern)
    if (match) {
      const parsed = new Date(match[0].replace(/.*?(\d{4}-\d{2}-\d{2}).*/, '$1'))
      if (!isNaN(parsed.getTime()) && parsed > new Date()) {
        return parsed
      }
    }
  }
  return undefined
}

export async function scrapeRSS(url: string): Promise<ScrapedOpportunity[]> {
  const feed = await rssParser.parseURL(url)
  return feed.items.map((item) => {
    const title = item.title || 'Untitled'
    const description = item.contentSnippet || item.content || item.summary || ''
    const link = item.link || url
    const publishedAt = item.pubDate ? new Date(item.pubDate) : undefined
    const deadline = extractDeadline(description)

    return {
      title,
      description,
      sourceUrl: link,
      publishedAt,
      deadline,
      rawContent: item.content || description,
      dedupHash: generateHash(title, link),
    }
  })
}

export async function scrapeWebPage(url: string): Promise<ScrapedOpportunity[]> {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'BidIntelligence/1.0' },
    signal: AbortSignal.timeout(20000),
  })

  if (!response.ok) throw new Error(`HTTP ${response.status}`)

  const html = await response.text()
  const $ = cheerio.load(html)
  const opportunities: ScrapedOpportunity[] = []

  // Generic selectors for common procurement portal patterns
  const selectors = [
    'table tr',
    '.opportunity, .bid, .tender, .rfp, .rfq, .notice',
    'article',
    'li.opportunity, li.bid, li.tender',
    '.search-results .result, .results .item',
  ]

  for (const selector of selectors) {
    const items = $(selector)
    if (items.length > 2) {
      items.each((_, el) => {
        const element = $(el)
        const title = element.find('a, h2, h3, .title, .name').first().text().trim()
        const description = element.text().trim()
        const link = element.find('a').first().attr('href')

        if (title && title.length > 10) {
          const fullUrl = link
            ? link.startsWith('http')
              ? link
              : new URL(link, url).toString()
            : url

          opportunities.push({
            title,
            description: description.slice(0, 2000),
            sourceUrl: fullUrl,
            deadline: extractDeadline(description),
            rawContent: description,
            dedupHash: generateHash(title, fullUrl),
          })
        }
      })
      if (opportunities.length > 0) break
    }
  }

  return opportunities
}

export async function scrapeSource(
  sourceType: string,
  url: string
): Promise<ScrapedOpportunity[]> {
  switch (sourceType) {
    case 'RSS':
      return scrapeRSS(url)
    case 'WEB_PAGE':
    case 'PROCUREMENT_PORTAL':
      return scrapeWebPage(url)
    default:
      return []
  }
}
