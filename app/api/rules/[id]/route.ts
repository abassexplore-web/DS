import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, requireRole, type AuthedRequest } from '@/lib/api-auth'
import { validate } from '@/lib/validate'
import { z } from 'zod'

const rulePatchSchema = z.object({
  keyword: z.string().min(1).max(100).optional(),
  area: z.string().min(1).max(100).optional(),
  weight: z.number().min(0).max(10).optional(),
  active: z.boolean().optional(),
})

export const PATCH = withAuth(async (req: AuthedRequest, { params }) => {
  const { id } = await params
  const body = await req.json()
  const { data, error } = validate(rulePatchSchema, body)
  if (error) return error

  const rule = await prisma.capabilityRule.update({ where: { id }, data })
  return NextResponse.json(rule)
})

export const DELETE = withAuth(async (req: AuthedRequest, { params }) => {
  const authError = requireRole('ADMIN')(req)
  if (authError) return authError

  const { id } = await params
  await prisma.capabilityRule.delete({ where: { id } })
  return NextResponse.json({ success: true })
})
