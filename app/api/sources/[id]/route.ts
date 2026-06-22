import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, type AuthedRequest } from '@/lib/api-auth'
import { validate, sourcePatchSchema } from '@/lib/validate'

export const PATCH = withAuth(async (req: AuthedRequest, { params }) => {
  const { id } = await params
  const body = await req.json()
  const { data, error } = validate(sourcePatchSchema, body)
  if (error) return error

  const source = await prisma.bidSource.update({ where: { id }, data })
  return NextResponse.json(source)
})

export const DELETE = withAuth(async (req: AuthedRequest, { params }) => {
  const { id } = await params
  await prisma.bidSource.delete({ where: { id } })
  return NextResponse.json({ success: true })
})
