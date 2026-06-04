import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { processSource } from '@/lib/processor'

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const source = await prisma.bidSource.findUnique({ where: { id } })
  if (!source) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const result = await processSource(source)
  return NextResponse.json({
    message: `Scanned ${result.scanned} items, ${result.newOpportunities} new`,
    ...result,
  })
}
