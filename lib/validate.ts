import { z } from 'zod'
import { NextResponse } from 'next/server'

export function validate<T>(schema: z.ZodType<T>, data: unknown): { data: T; error: null } | { data: null; error: Response } {
  const result = schema.safeParse(data)
  if (!result.success) {
    return {
      data: null,
      error: NextResponse.json(
        { error: 'Validation error', issues: result.error.flatten().fieldErrors },
        { status: 422 }
      ),
    }
  }
  return { data: result.data, error: null }
}

// Shared schemas
export const sourceCreateSchema = z.object({
  name: z.string().min(1).max(100),
  url: z.url(),
  type: z.enum(['RSS', 'WEB_PAGE', 'PROCUREMENT_PORTAL', 'MANUAL']),
  schedule: z.string().optional(),
})

export const sourcePatchSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  url: z.url().optional(),
  type: z.enum(['RSS', 'WEB_PAGE', 'PROCUREMENT_PORTAL', 'MANUAL']).optional(),
  schedule: z.string().optional(),
  enabled: z.boolean().optional(),
})

export const opportunityPatchSchema = z.object({
  status: z.enum(['NEW', 'REVIEWING', 'PURSUING', 'IGNORED', 'ARCHIVED', 'CLOSED']).optional(),
  category: z.string().max(100).optional(),
  location: z.string().max(100).optional(),
  organization: z.string().max(200).optional(),
})

export const ruleCreateSchema = z.object({
  keyword: z.string().min(1).max(100),
  weight: z.number().min(0).max(10).optional(),
  area: z.string().min(1).max(100),
  active: z.boolean().optional(),
})
