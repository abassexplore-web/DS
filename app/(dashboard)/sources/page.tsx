import { prisma } from '@/lib/prisma'
import { formatDateTime } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import { AddSourceForm } from '@/components/sources/add-source-form'
import { SourceCard } from '@/components/sources/source-card'

export const dynamic = 'force-dynamic'

export default async function SourcesPage() {
  const sources = await prisma.bidSource.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { opportunities: true } },
    },
  })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Bid Sources</h1>
        <p className="text-sm text-gray-500 mt-1">Manage the sources the system monitors for bid opportunities.</p>
      </div>

      <AddSourceForm />

      <div className="space-y-3">
        {sources.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            No sources configured yet. Add your first source above.
          </div>
        ) : (
          sources.map((source) => (
            <SourceCard key={source.id} source={source} opportunityCount={source._count.opportunities} />
          ))
        )}
      </div>
    </div>
  )
}
