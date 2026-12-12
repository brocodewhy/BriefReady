import { FlaskConical } from 'lucide-react'
import type { Metadata } from 'next'
import { MarkerNote, MarkerUnderline } from '@/components/marker-annotations'
import { PageHeader } from '@/components/site/page-header'
import { StatusPill } from '@/components/site/status-pill'
import type { RequirementStatus } from '@/lib/schema'

export const metadata: Metadata = {
  title: 'Test results',
  description: 'Expected versus actual classifications from BriefReady test runs.',
}

const TEST_ROWS: { message: string; expected: RequirementStatus }[] = [
  { message: '“Logo is attached.”', expected: 'confirmed' },
  { message: '“Build a modern website for my bakery.”', expected: 'unclear' },
  { message: '“Complete it ASAP.”', expected: 'unclear' },
  { message: '“We need a five-page site: Home, Menu, About, Gallery, Contact.”', expected: 'confirmed' },
  { message: '“Include all necessary features.” (no payment details given)', expected: 'missing' },
]

export default function ResultsPage() {
  return (
    <main id="main" className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-12 sm:px-6 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <PageHeader
            eyebrow="Results"
            title="Test results"
            description="Each test message has a classification we expect. Real runs will record what the system actually returned."
          />
          <MarkerUnderline variant="sweep" tone="teal" className="mt-1 h-3 w-40" />
        </div>
        <MarkerNote tone="teal" className="-rotate-2 text-[19px]">
          honest benchmarks only
        </MarkerNote>
      </div>

      <div
        role="note"
        className="glass-surface flex items-start gap-3 rounded-xl border border-primary/30 bg-accent p-5 text-accent-foreground"
      >
        <FlaskConical className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
        <p className="leading-relaxed">Results will be filled from real test runs. No untested percentages.</p>
      </div>

      <div className="glass-surface overflow-x-auto rounded-2xl border border-border bg-card card-shadow">
        <table className="w-full min-w-[44rem] text-left">
          <caption className="sr-only">Test messages with expected and actual classifications</caption>
          <thead className="bg-secondary text-sm text-muted-foreground">
            <tr>
              <th scope="col" className="px-5 py-3.5 font-medium">Test message</th>
              <th scope="col" className="px-5 py-3.5 font-medium">Expected classification</th>
              <th scope="col" className="px-5 py-3.5 font-medium">Actual classification</th>
              <th scope="col" className="px-5 py-3.5 font-medium">Match</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-card">
            {TEST_ROWS.map((row) => (
              <tr key={row.message} className="transition-colors hover:bg-primary-container/25">
                <th scope="row" className="px-5 py-4 font-mono text-sm font-normal leading-relaxed text-on-surface-strong">
                  {row.message}
                </th>
                <td className="px-5 py-4">
                  <StatusPill status={row.expected} />
                </td>
                <td className="px-5 py-4 text-sm italic text-muted-foreground">Not measured yet</td>
                <td className="px-5 py-4 text-sm italic text-muted-foreground">Not measured yet</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
