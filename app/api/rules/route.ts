import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, type AuthedRequest } from '@/lib/api-auth'
import { validate, ruleCreateSchema } from '@/lib/validate'

export const GET = withAuth(async () => {
  const rules = await prisma.capabilityRule.findMany({
    orderBy: [{ area: 'asc' }, { weight: 'desc' }],
  })
  return NextResponse.json(rules)
})

export const POST = withAuth(async (req: AuthedRequest) => {
  const body = await req.json()
  const { data, error } = validate(ruleCreateSchema, body)
  if (error) return error

  const rule = await prisma.capabilityRule.create({
    data: { keyword: data.keyword, area: data.area, weight: data.weight ?? 1.0, active: data.active ?? true },
  })
  return NextResponse.json(rule, { status: 201 })
})
