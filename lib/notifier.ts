import nodemailer from 'nodemailer'
import { prisma } from './prisma'
import { Opportunity, MatchResult } from '@prisma/client'

interface EmailSettings {
  host: string
  port: number
  user: string
  pass: string
  from: string
}

async function getEmailSettings(): Promise<EmailSettings | null> {
  const settings = await prisma.setting.findMany({
    where: { key: { in: ['email_host', 'email_port', 'email_user', 'email_pass', 'email_from'] } },
  })
  const map = Object.fromEntries(settings.map((s) => [s.key, s.value]))
  if (!map.email_host) return null
  return {
    host: map.email_host,
    port: parseInt(map.email_port || '587'),
    user: map.email_user || '',
    pass: map.email_pass || '',
    from: map.email_from || 'noreply@bidplatform.local',
  }
}

async function getNotificationEmail(): Promise<string | null> {
  const setting = await prisma.setting.findUnique({ where: { key: 'notification_email' } })
  return setting?.value || null
}

export async function sendOpportunityNotification(
  opportunity: Opportunity & { matchResult: MatchResult | null }
): Promise<void> {
  const [emailSettings, recipientEmail] = await Promise.all([
    getEmailSettings(),
    getNotificationEmail(),
  ])

  if (!recipientEmail) return

  const match = opportunity.matchResult
  if (!match) return

  const subject = `[BidAlert] New ${match.recommendation} Match (Score: ${match.score}) — ${opportunity.title}`

  const deadlineStr = opportunity.deadline
    ? new Date(opportunity.deadline).toLocaleDateString('en-CA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Not specified'

  const publishedStr = opportunity.publishedAt
    ? new Date(opportunity.publishedAt).toLocaleDateString('en-CA')
    : 'Not specified'

  const body = `
BID INTELLIGENCE ALERT
======================

Title: ${opportunity.title}
Organization: ${opportunity.organization || 'Unknown'}
Location: ${opportunity.location || 'Unknown'}
Published: ${publishedStr}
Deadline: ${deadlineStr}

MATCH SCORE: ${match.score}/100
Recommendation: ${match.recommendation}

Primary Reason:
${match.primaryReason}

Matched Keywords:
${match.matchedTerms.map((t) => `  • ${t}`).join('\n') || '  None'}

AI SUMMARY:
${match.aiSummary || 'AI analysis not available.'}

AI RELEVANCE:
${match.aiRelevance || 'Not assessed.'}

KEY REQUIREMENTS:
${match.aiKeyRequirements?.map((r) => `  • ${r}`).join('\n') || '  Not extracted.'}

PROJECT TYPE: ${match.aiProjectType || 'Unknown'}

PURSUIT RECOMMENDATION:
${match.aiPursuit || match.recommendation}

SOURCE: ${opportunity.sourceUrl}

---
View full opportunity: ${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/opportunities/${opportunity.id}
Bid Intelligence Platform
`.trim()

  // Store notification record
  const notification = await prisma.notification.create({
    data: {
      opportunityId: opportunity.id,
      channel: 'EMAIL',
      recipient: recipientEmail,
      subject,
      body,
      status: 'PENDING',
    },
  })

  if (!emailSettings) {
    // Log notification even if we can't send — useful for dev
    console.log('[Notifier] No email configured. Notification logged:')
    console.log(body)
    await prisma.notification.update({
      where: { id: notification.id },
      data: { status: 'FAILED', error: 'Email not configured' },
    })
    return
  }

  try {
    const transporter = nodemailer.createTransport({
      host: emailSettings.host,
      port: emailSettings.port,
      secure: emailSettings.port === 465,
      auth: emailSettings.user ? { user: emailSettings.user, pass: emailSettings.pass } : undefined,
    })

    await transporter.sendMail({
      from: emailSettings.from,
      to: recipientEmail,
      subject,
      text: body,
    })

    await prisma.notification.update({
      where: { id: notification.id },
      data: { status: 'SENT', sentAt: new Date() },
    })
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err)
    await prisma.notification.update({
      where: { id: notification.id },
      data: { status: 'FAILED', error },
    })
    console.error('[Notifier] Failed to send email:', error)
  }
}
