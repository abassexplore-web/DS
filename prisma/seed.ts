import { PrismaClient, SourceType, Role } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import bcrypt from 'bcryptjs'

const connectionString = process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/bid_intelligence'
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) } as any)

const CAPABILITY_RULES = [
  // Service & Experience Design
  { keyword: 'service design', weight: 2.0, area: 'Service Design' },
  { keyword: 'experience design', weight: 2.0, area: 'Experience Design' },
  { keyword: 'product design', weight: 1.8, area: 'Product Design' },
  { keyword: 'ux design', weight: 1.8, area: 'UX/UI Design' },
  { keyword: 'ui design', weight: 1.8, area: 'UX/UI Design' },
  { keyword: 'ux/ui', weight: 1.8, area: 'UX/UI Design' },
  { keyword: 'user interface', weight: 1.5, area: 'UX/UI Design' },
  { keyword: 'user experience', weight: 2.0, area: 'UX/UI Design' },
  { keyword: 'content design', weight: 1.8, area: 'Content Design' },
  { keyword: 'design system', weight: 1.8, area: 'Design Systems' },
  { keyword: 'design standards', weight: 1.5, area: 'Design Systems' },
  { keyword: 'design thinking', weight: 1.8, area: 'Design Thinking' },
  { keyword: 'AI design', weight: 2.0, area: 'AI Design' },
  { keyword: 'conversation design', weight: 2.0, area: 'AI Design' },
  { keyword: 'chatbot design', weight: 1.8, area: 'AI Design' },
  { keyword: 'AI agent', weight: 1.8, area: 'AI Design' },

  // User Research & Engagement
  { keyword: 'user research', weight: 2.0, area: 'User Research' },
  { keyword: 'stakeholder engagement', weight: 1.8, area: 'Stakeholder Engagement' },
  { keyword: 'stakeholder', weight: 1.2, area: 'Stakeholder Engagement' },
  { keyword: 'user stories', weight: 1.5, area: 'User Research' },
  { keyword: 'personas', weight: 1.5, area: 'User Research' },
  { keyword: 'journey mapping', weight: 2.0, area: 'User Research' },
  { keyword: 'customer journey', weight: 1.8, area: 'User Research' },
  { keyword: 'needs assessment', weight: 1.8, area: 'User Research' },
  { keyword: 'discovery', weight: 1.2, area: 'User Research' },
  { keyword: 'usability testing', weight: 2.0, area: 'Usability' },
  { keyword: 'usability', weight: 1.5, area: 'Usability' },

  // Workshops & Facilitation
  { keyword: 'workshop facilitation', weight: 2.0, area: 'Facilitation' },
  { keyword: 'workshop', weight: 1.2, area: 'Facilitation' },
  { keyword: 'facilitation', weight: 1.8, area: 'Facilitation' },
  { keyword: 'consultation', weight: 1.5, area: 'Facilitation' },
  { keyword: 'co-design', weight: 2.0, area: 'Facilitation' },

  // Accessibility
  { keyword: 'accessibility', weight: 2.0, area: 'Accessibility' },
  { keyword: 'WCAG', weight: 2.0, area: 'Accessibility' },
  { keyword: 'inclusive design', weight: 1.8, area: 'Accessibility' },

  // Digital Transformation
  { keyword: 'digital transformation', weight: 2.0, area: 'Digital Transformation' },
  { keyword: 'modernization', weight: 1.5, area: 'Digital Transformation' },
  { keyword: 'digitization', weight: 1.5, area: 'Digital Transformation' },
  { keyword: 'transformation', weight: 1.0, area: 'Digital Transformation' },
  { keyword: 'transition', weight: 0.8, area: 'Digital Transformation' },

  // Change Management & Training
  { keyword: 'change management', weight: 2.0, area: 'Change Management' },
  { keyword: 'change support', weight: 1.8, area: 'Change Management' },
  { keyword: 'user adoption', weight: 1.8, area: 'Change Management' },
  { keyword: 'training development', weight: 2.0, area: 'Training' },
  { keyword: 'training', weight: 1.2, area: 'Training' },
  { keyword: 'capacity building', weight: 1.5, area: 'Training' },

  // Content & Writing
  { keyword: 'content audit', weight: 1.8, area: 'Content' },
  { keyword: 'content strategy', weight: 1.8, area: 'Content' },
  { keyword: 'content writing', weight: 1.8, area: 'Content' },
  { keyword: 'technical writing', weight: 1.8, area: 'Content' },
  { keyword: 'plain language', weight: 1.5, area: 'Content' },

  // Process & Analysis
  { keyword: 'business process', weight: 1.5, area: 'Process Improvement' },
  { keyword: 'process redesign', weight: 2.0, area: 'Process Improvement' },
  { keyword: 'process improvement', weight: 1.8, area: 'Process Improvement' },
  { keyword: 'continuous improvement', weight: 1.5, area: 'Process Improvement' },
  { keyword: 'current state', weight: 1.2, area: 'Process Improvement' },
  { keyword: 'future state', weight: 1.2, area: 'Process Improvement' },
  { keyword: 'environmental scan', weight: 1.5, area: 'Process Improvement' },
  { keyword: 'jurisdictional scan', weight: 1.5, area: 'Process Improvement' },
  { keyword: 'competitive analysis', weight: 1.5, area: 'Process Improvement' },
  { keyword: 'KPI', weight: 1.2, area: 'Process Improvement' },
  { keyword: 'optimization', weight: 1.0, area: 'Process Improvement' },

  // Project Types
  { keyword: 'ERP implementation', weight: 1.8, area: 'ERP/Systems' },
  { keyword: 'CRM implementation', weight: 1.8, area: 'ERP/Systems' },
  { keyword: 'case management', weight: 1.5, area: 'ERP/Systems' },
  { keyword: 'citizen services', weight: 1.8, area: 'Digital Services' },
  { keyword: 'digital services', weight: 1.8, area: 'Digital Services' },
  { keyword: 'public website', weight: 1.5, area: 'Digital Services' },
  { keyword: 'mobile app', weight: 1.5, area: 'Digital Services' },
  { keyword: 'portal', weight: 1.2, area: 'Digital Services' },
  { keyword: 'employee platform', weight: 1.5, area: 'Digital Services' },
  { keyword: 'service optimization', weight: 1.8, area: 'Service Design' },
  { keyword: 'iterative development', weight: 1.5, area: 'Agile/Iterative' },
  { keyword: 'advisory', weight: 1.0, area: 'Advisory' },
  { keyword: 'design advisory', weight: 2.0, area: 'Advisory' },
]

const SAMPLE_SOURCES = [
  {
    name: 'MERX Canadian Public Tenders',
    url: 'https://www.merx.com/rss',
    type: SourceType.RSS,
    schedule: '0 */6 * * *',
    enabled: false,
  },
  {
    name: 'Canada Buys',
    url: 'https://canadabuys.canada.ca/en/tender-opportunities',
    type: SourceType.PROCUREMENT_PORTAL,
    schedule: '0 8 * * *',
    enabled: false,
  },
  {
    name: 'BC Bid',
    url: 'https://www.bcbid.gov.bc.ca/',
    type: SourceType.PROCUREMENT_PORTAL,
    schedule: '0 9 * * 1-5',
    enabled: false,
  },
]

const DEFAULT_SETTINGS = [
  { key: 'scoring_threshold', value: '60' },
  { key: 'notification_email', value: 'admin@example.com' },
  { key: 'notification_channels', value: JSON.stringify(['EMAIL']) },
  { key: 'scan_enabled', value: 'true' },
  { key: 'ai_enabled', value: 'true' },
  { key: 'email_host', value: '' },
  { key: 'email_port', value: '587' },
  { key: 'email_user', value: '' },
  { key: 'email_pass', value: '' },
  { key: 'email_from', value: 'noreply@bidplatform.local' },
  { key: 'anthropic_api_key', value: '' },
]

async function main() {
  console.log('Seeding database...')

  // Admin user
  const passwordHash = await bcrypt.hash('admin123', 12)
  await prisma.user.upsert({
    where: { email: 'admin@bidplatform.local' },
    update: {},
    create: {
      email: 'admin@bidplatform.local',
      name: 'Platform Admin',
      passwordHash,
      role: Role.ADMIN,
    },
  })

  // Viewer user
  const viewerHash = await bcrypt.hash('viewer123', 12)
  await prisma.user.upsert({
    where: { email: 'viewer@bidplatform.local' },
    update: {},
    create: {
      email: 'viewer@bidplatform.local',
      name: 'Bid Viewer',
      passwordHash: viewerHash,
      role: Role.VIEWER,
    },
  })

  // Capability rules
  for (const rule of CAPABILITY_RULES) {
    await prisma.capabilityRule.upsert({
      where: { id: rule.keyword },
      update: rule,
      create: { id: rule.keyword, ...rule },
    })
  }

  // Sources
  for (const source of SAMPLE_SOURCES) {
    const existing = await prisma.bidSource.findFirst({ where: { url: source.url } })
    if (!existing) {
      await prisma.bidSource.create({ data: source })
    }
  }

  // Settings
  for (const setting of DEFAULT_SETTINGS) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    })
  }

  console.log('Seed complete.')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
