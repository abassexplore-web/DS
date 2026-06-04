'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Trash2, ToggleLeft, ToggleRight } from 'lucide-react'
import { CapabilityRule } from '@prisma/client'

export function RulesTable({ rules }: { rules: CapabilityRule[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)

  async function toggleRule(id: string, active: boolean) {
    setLoading(id)
    await fetch(`/api/rules/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: !active }),
    })
    router.refresh()
    setLoading(null)
  }

  async function deleteRule(id: string, keyword: string) {
    if (!confirm(`Delete rule "${keyword}"?`)) return
    setLoading(id)
    await fetch(`/api/rules/${id}`, { method: 'DELETE' })
    router.refresh()
    setLoading(null)
  }

  const grouped = rules.reduce<Record<string, CapabilityRule[]>>((acc, rule) => {
    if (!acc[rule.area]) acc[rule.area] = []
    acc[rule.area].push(rule)
    return acc
  }, {})

  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([area, areaRules]) => (
        <div key={area}>
          <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
            {area}
            <span className="text-xs font-normal text-gray-400">({areaRules.length})</span>
          </h3>
          <div className="bg-white border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                <tr>
                  <th className="text-left px-4 py-2.5">Keyword</th>
                  <th className="text-center px-4 py-2.5">Weight</th>
                  <th className="text-center px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y">
                {areaRules.map((rule) => (
                  <tr key={rule.id} className={rule.active ? '' : 'opacity-50'}>
                    <td className="px-4 py-2.5 font-medium text-gray-800">{rule.keyword}</td>
                    <td className="px-4 py-2.5 text-center">
                      <span className={`text-xs px-2 py-0.5 rounded ${rule.weight >= 2 ? 'bg-green-100 text-green-700' : rule.weight >= 1.5 ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                        {rule.weight.toFixed(1)}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${rule.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {rule.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => toggleRule(rule.id, rule.active)}
                          disabled={loading === rule.id}
                          className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
                          title={rule.active ? 'Deactivate' : 'Activate'}
                        >
                          {rule.active ? (
                            <ToggleRight className="h-4 w-4 text-green-500" />
                          ) : (
                            <ToggleLeft className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          onClick={() => deleteRule(rule.id, rule.keyword)}
                          disabled={loading === rule.id}
                          className="p-1 rounded hover:bg-red-50 text-gray-300 hover:text-red-500 transition-colors"
                          title="Delete rule"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  )
}
