import { prisma } from '@/lib/prisma'
import { AddRuleForm } from '@/components/rules/add-rule-form'
import { RulesTable } from '@/components/rules/rules-table'

export const dynamic = 'force-dynamic'

export default async function RulesPage() {
  const rules = await prisma.capabilityRule.findMany({
    orderBy: [{ area: 'asc' }, { weight: 'desc' }],
  })

  const areas = [...new Set(rules.map((r) => r.area))].sort()

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Rules & Keywords</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage the capability keywords used to score bid opportunities.
        </p>
      </div>

      <AddRuleForm />

      <div>
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-500">
            {rules.length} rules across {areas.length} capability areas
          </p>
        </div>
        <RulesTable rules={rules} />
      </div>
    </div>
  )
}
