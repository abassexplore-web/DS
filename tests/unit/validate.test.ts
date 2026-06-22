import { describe, it, expect } from 'vitest'
import { validate, sourceCreateSchema, opportunityPatchSchema, ruleCreateSchema } from '@/lib/validate'

describe('validate()', () => {
  it('returns data on valid input', () => {
    const { data, error } = validate(sourceCreateSchema, {
      name: 'CanadaBuys', url: 'https://canadabuys.canada.ca/en/tender-opportunities.rss', type: 'RSS',
    })
    expect(error).toBeNull()
    expect(data?.name).toBe('CanadaBuys')
  })

  it('returns 422 response on missing required field', () => {
    const { data, error } = validate(sourceCreateSchema, { name: 'Test' })
    expect(data).toBeNull()
    expect(error).toBeTruthy()
  })

  it('rejects unknown source types', () => {
    const { data, error } = validate(sourceCreateSchema, {
      name: 'X', url: 'https://example.com', type: 'SCRAPER',
    })
    expect(data).toBeNull()
    expect(error).toBeTruthy()
  })

  it('validates opportunityPatchSchema allows partial update', () => {
    const { data, error } = validate(opportunityPatchSchema, { status: 'PURSUING' })
    expect(error).toBeNull()
    expect(data?.status).toBe('PURSUING')
  })

  it('rejects invalid status values', () => {
    const { data, error } = validate(opportunityPatchSchema, { status: 'MAYBE' })
    expect(data).toBeNull()
    expect(error).toBeTruthy()
  })

  it('validates ruleCreateSchema with optional weight', () => {
    const { data, error } = validate(ruleCreateSchema, { keyword: 'ux design', area: 'UX/UI' })
    expect(error).toBeNull()
    expect(data?.weight).toBeUndefined()
  })

  it('rejects weight out of range', () => {
    const { data, error } = validate(ruleCreateSchema, { keyword: 'ux', area: 'UX', weight: 99 })
    expect(data).toBeNull()
    expect(error).toBeTruthy()
  })
})
