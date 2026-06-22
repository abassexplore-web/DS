import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, type AuthedRequest } from '@/lib/api-auth'
import { validate, opportunityPatchSchema } from '@/lib/validate'

export const GET = withAuth(async (req: AuthedRequest, { params }) => {
  const { id } = await params
  const opportunity = await prisma.opportunity.findUnique({
    where: { id },
    include: { matchResult: true, source: true, notifications: true },
  })
  if (!opportunity) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(opportunity)
})

export const PATCH = withAuth(async (req: AuthedRequest, { params }) => {
  const { id } = await params
  const body = await req.json()
  const { data, error } = validate(opportunityPatchSchema, body)
  if (error) return error

  const opportunity = await prisma.opportunity.update({ where: { id }, data })
  return NextResponse.json(opportunity)
})

export const DELETE = withAuth(async (req: AuthedRequest, { params }) => {
  const { id } = await params
  await prisma.opportunity.delete({ where: { id } })
  return NextResponse.json({ success: true })
})
