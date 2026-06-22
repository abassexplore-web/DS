import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, type AuthedRequest } from '@/lib/api-auth'
import { validate, sourceCreateSchema } from '@/lib/validate'

export const GET = withAuth(async () => {
  const sources = await prisma.bidSource.findMany({
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { opportunities: true } } },
  })
  return NextResponse.json(sources)
})

export const POST = withAuth(async (req: AuthedRequest) => {
  const body = await req.json()
  const { data, error } = validate(sourceCreateSchema, body)
  if (error) return error

  const source = await prisma.bidSource.create({
    data: { name: data.name, url: data.url, type: data.type, schedule: data.schedule ?? '0 */6 * * *' },
  })
  return NextResponse.json(source, { status: 201 })
})
