// PursuitIQ mock data — Canadian government consulting bid intelligence

export const fmt = (n: number) =>
  '$' + (n >= 1e6 ? (n / 1e6).toFixed(n % 1e6 === 0 ? 0 : 1) + 'M' : (n / 1e3).toFixed(0) + 'K')

export const TODAY = '2026-06-19'

export function fmtDate(s: string) {
  const d = new Date(s + 'T00:00')
  return d.toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })
}

export function daysTo(s: string) {
  return Math.max(0, Math.round((new Date(s + 'T00:00').getTime() - new Date(TODAY + 'T00:00').getTime()) / 864e5))
}

export interface Reason { t: string; d: string; w: string }

export interface Opportunity {
  id: string; title: string; agency: string; portal: string; type: string;
  region: string; province: string; category: string;
  value: number; closes: string; posted: string;
  score: number; rec: 'pursue' | 'conditions' | 'decline'; winProb: number;
  difficulty: 'Low' | 'Medium' | 'High'; strategicValue: 'High' | 'Medium' | 'Low';
  clearance: string; incumbent: string | null; competitors: number;
  summary: string; tags: string[]; reasons: Reason[];
}

export const opportunities: Opportunity[] = [
  {
    id: 'OPP-4821', title: 'Digital service modernization — Service Canada benefits platform',
    agency: 'Employment and Social Development Canada', portal: 'CanadaBuys', type: 'RFP',
    region: 'Federal', province: 'National', category: 'Digital transformation',
    value: 14200000, closes: '2026-07-09', posted: '2026-06-02',
    score: 87, rec: 'pursue', winProb: 0.71, difficulty: 'Medium', strategicValue: 'High',
    clearance: 'Reliability', incumbent: 'Accenture', competitors: 5,
    summary: 'Multi-year engagement to modernize the EI and CPP benefits delivery platform, including service design, cloud migration and accessibility uplift to WCAG 2.1 AA.',
    tags: ['Cloud', 'Service design', 'Accessibility'],
    reasons: [
      { t: 'Strong past performance', d: '3 similar federal benefits delivery wins in last 24 months', w: '+18' },
      { t: 'Incumbent vulnerability', d: 'Accenture flagged in 2 recent performance reviews', w: '+11' },
      { t: 'Capability fit', d: '92% match to mandatory technical criteria', w: '+22' },
      { t: 'Resource availability', d: 'Cloud practice at 78% utilization through Q4', w: '-6' },
    ],
  },
  {
    id: 'OPP-4799', title: 'Cybersecurity posture assessment & SOC uplift',
    agency: 'Shared Services Canada', portal: 'CanadaBuys', type: 'RFP',
    region: 'Federal', province: 'National', category: 'Cybersecurity',
    value: 6800000, closes: '2026-06-26', posted: '2026-05-28',
    score: 92, rec: 'pursue', winProb: 0.78, difficulty: 'Low', strategicValue: 'High',
    clearance: 'Secret', incumbent: null, competitors: 3,
    summary: 'Enterprise security operations centre maturity assessment and 18-month uplift program across 43 GC departments, aligned to ITSG-33 controls.',
    tags: ['Security', 'ITSG-33', 'SOC'],
    reasons: [
      { t: 'No incumbent advantage', d: 'New requirement — open field', w: '+14' },
      { t: 'Cleared resources ready', d: '11 Secret-cleared specialists available', w: '+19' },
      { t: 'Reference strength', d: 'DND SOC engagement directly relevant', w: '+24' },
      { t: 'Low competitive density', d: 'Only 3 qualified bidders forecast', w: '+9' },
    ],
  },
  {
    id: 'OPP-4815', title: 'BC health authority — clinical data platform advisory',
    agency: 'Provincial Health Services Authority', portal: 'BC Bid', type: 'RFP',
    region: 'Provincial', province: 'British Columbia', category: 'Data & analytics',
    value: 3400000, closes: '2026-07-02', posted: '2026-05-30',
    score: 64, rec: 'conditions', winProb: 0.46, difficulty: 'High', strategicValue: 'Medium',
    clearance: 'Reliability', incumbent: 'Deloitte', competitors: 7,
    summary: 'Strategic advisory and architecture for a consolidated clinical data platform supporting 12 health authorities, with FHIR interoperability and privacy-by-design.',
    tags: ['Healthcare', 'FHIR', 'Privacy'],
    reasons: [
      { t: 'Strong incumbent', d: 'Deloitte holds the current strategy mandate', w: '-15' },
      { t: 'High competition', d: '7 firms expected to bid', w: '-9' },
      { t: 'Domain credibility', d: 'Limited BC health references', w: '-7' },
      { t: 'Margin headroom', d: 'Pricing band supports 34% target margin', w: '+12' },
    ],
  },
  {
    id: 'OPP-4830', title: 'Municipal smart infrastructure & IoT roadmap',
    agency: 'City of Calgary', portal: 'Alberta Purchasing Connection', type: 'RFP',
    region: 'Municipal', province: 'Alberta', category: 'Advisory',
    value: 1900000, closes: '2026-07-15', posted: '2026-06-05',
    score: 73, rec: 'pursue', winProb: 0.58, difficulty: 'Medium', strategicValue: 'Medium',
    clearance: 'None', incumbent: null, competitors: 4,
    summary: 'Develop a 10-year smart infrastructure and IoT investment roadmap with business case, governance model and procurement strategy.',
    tags: ['Smart city', 'IoT', 'Strategy'],
    reasons: [
      { t: 'Local presence', d: 'Calgary delivery centre and prior city work', w: '+16' },
      { t: 'Capability fit', d: '84% match to evaluation criteria', w: '+13' },
      { t: 'Modest contract value', d: 'Lower strategic priority vs. federal pipeline', w: '-5' },
    ],
  },
  {
    id: 'OPP-4788', title: 'Procurement transformation & SAP Ariba implementation',
    agency: 'Public Services and Procurement Canada', portal: 'CanadaBuys', type: 'RFP',
    region: 'Federal', province: 'National', category: 'ERP / Implementation',
    value: 22500000, closes: '2026-08-04', posted: '2026-05-20',
    score: 81, rec: 'pursue', winProb: 0.63, difficulty: 'Medium', strategicValue: 'High',
    clearance: 'Reliability', incumbent: 'PwC', competitors: 6,
    summary: 'End-to-end procurement transformation including SAP Ariba implementation, change management and 24-month managed support across PSPC.',
    tags: ['SAP', 'ERP', 'Change mgmt'],
    reasons: [
      { t: 'Flagship reference fit', d: 'Federal ERP program directly comparable', w: '+20' },
      { t: 'Partner ecosystem', d: 'SAP gold partnership strengthens bid', w: '+12' },
      { t: 'Incumbent present', d: 'PwC delivered the discovery phase', w: '-10' },
      { t: 'Largest pipeline value', d: 'Top revenue opportunity this quarter', w: '+15' },
    ],
  },
  {
    id: 'OPP-4842', title: 'Indigenous services — case management system advisory',
    agency: 'Indigenous Services Canada', portal: 'CanadaBuys', type: 'RFI',
    region: 'Federal', province: 'National', category: 'Advisory',
    value: 2700000, closes: '2026-07-21', posted: '2026-06-08',
    score: 55, rec: 'conditions', winProb: 0.39, difficulty: 'High', strategicValue: 'Medium',
    clearance: 'Reliability', incumbent: null, competitors: 5,
    summary: 'Early-stage RFI for advisory services on a community-centred case management system, with mandatory Indigenous participation requirements.',
    tags: ['Social services', 'Indigenous participation'],
    reasons: [
      { t: 'Participation requirement', d: 'Indigenous business partner needed to qualify', w: '-14' },
      { t: 'Early stage', d: 'RFI only — no committed budget yet', w: '-8' },
      { t: 'Mission alignment', d: 'Supports public-sector growth strategy', w: '+10' },
    ],
  },
  {
    id: 'OPP-4810', title: 'Cloud landing zone & FinOps managed services',
    agency: 'Canada Revenue Agency', portal: 'CanadaBuys', type: 'RFQ',
    region: 'Federal', province: 'National', category: 'Cloud',
    value: 9100000, closes: '2026-06-30', posted: '2026-05-26',
    score: 79, rec: 'pursue', winProb: 0.61, difficulty: 'Medium', strategicValue: 'High',
    clearance: 'Secret', incumbent: 'CGI', competitors: 4,
    summary: 'Azure landing zone build-out, FinOps practice establishment and 3-year managed services for CRA\'s protected-B workloads.',
    tags: ['Azure', 'FinOps', 'Protected B'],
    reasons: [
      { t: 'Incumbent advantage', d: 'We hold an adjacent CRA hosting contract', w: '+17' },
      { t: 'Cleared team', d: 'Secret-cleared cloud engineers staffed', w: '+13' },
      { t: 'Pricing pressure', d: 'RFQ format weights price heavily', w: '-7' },
    ],
  },
  {
    id: 'OPP-4855', title: 'Ontario transit — fare system program assurance',
    agency: 'Metrolinx', portal: 'MERX', type: 'RFP',
    region: 'Provincial', province: 'Ontario', category: 'Program assurance',
    value: 4600000, closes: '2026-07-28', posted: '2026-06-10',
    score: 48, rec: 'decline', winProb: 0.28, difficulty: 'High', strategicValue: 'Low',
    clearance: 'None', incumbent: 'KPMG', competitors: 8,
    summary: 'Independent program assurance and quality oversight for a regional fare collection system replacement program.',
    tags: ['Transit', 'Assurance', 'QA'],
    reasons: [
      { t: 'Crowded field', d: '8 firms incl. all Big Four expected', w: '-12' },
      { t: 'Weak references', d: 'No comparable transit assurance work', w: '-13' },
      { t: 'Low strategic value', d: 'Outside target growth sectors', w: '-9' },
    ],
  },
]

export const competitors = [
  { name: 'Deloitte', wins: 34, winRate: 0.41, avgValue: 8.2, sectors: ['Health', 'Federal', 'Finance'], trend: 'up' as const, note: 'Aggressive on health and digital.' },
  { name: 'Accenture', wins: 29, winRate: 0.38, avgValue: 11.4, sectors: ['Federal', 'Cloud', 'Defence'], trend: 'up' as const, note: 'Strong on large federal platforms.' },
  { name: 'PwC', wins: 21, winRate: 0.33, avgValue: 6.7, sectors: ['Finance', 'ERP', 'Advisory'], trend: 'flat' as const, note: 'Discovery-to-delivery plays.' },
  { name: 'KPMG', wins: 18, winRate: 0.30, avgValue: 5.1, sectors: ['Assurance', 'Transit', 'Risk'], trend: 'down' as const, note: 'Price-competitive on assurance.' },
  { name: 'IBM', wins: 14, winRate: 0.27, avgValue: 13.9, sectors: ['Cloud', 'AI', 'Defence'], trend: 'flat' as const, note: 'Platform + product bundles.' },
]

export const pipelineByStage = [
  { stage: 'Identified', count: 23, value: 71000000 },
  { stage: 'Qualifying', count: 14, value: 52000000 },
  { stage: 'Pursuing', count: 9, value: 48000000 },
  { stage: 'Proposal', count: 6, value: 39000000 },
  { stage: 'Submitted', count: 4, value: 27000000 },
]

export const forecast = [
  { m: 'Jan', actual: 12, predicted: null },
  { m: 'Feb', actual: 18, predicted: null },
  { m: 'Mar', actual: 15, predicted: null },
  { m: 'Apr', actual: 22, predicted: null },
  { m: 'May', actual: 26, predicted: null },
  { m: 'Jun', actual: 24, predicted: 24 },
  { m: 'Jul', actual: null, predicted: 31 },
  { m: 'Aug', actual: null, predicted: 38 },
  { m: 'Sep', actual: null, predicted: 35 },
  { m: 'Oct', actual: null, predicted: 44 },
]

export const sectorPerf = [
  { sector: 'Federal digital', winRate: 0.64, value: 142 },
  { sector: 'Cybersecurity', winRate: 0.71, value: 88 },
  { sector: 'Cloud & infra', winRate: 0.58, value: 96 },
  { sector: 'Health', winRate: 0.42, value: 61 },
  { sector: 'Transit & assurance', winRate: 0.29, value: 34 },
]

export const proposalSections = [
  { id: 'exec', title: 'Executive summary', status: 'drafted', words: 480, score: 88 },
  { id: 'approach', title: 'Technical approach & methodology', status: 'drafted', words: 1240, score: 82 },
  { id: 'team', title: 'Team & key personnel', status: 'review', words: 760, score: 74 },
  { id: 'experience', title: 'Relevant experience & case studies', status: 'drafted', words: 980, score: 91 },
  { id: 'risk', title: 'Risk management plan', status: 'todo', words: 0, score: null },
  { id: 'pricing', title: 'Pricing narrative', status: 'todo', words: 0, score: null },
]
