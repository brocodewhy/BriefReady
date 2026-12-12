import type { Metadata } from 'next'
import { PageHeader } from '@/components/site/page-header'
import { VerifyDemo } from '@/components/site/verify-demo'

export const metadata: Metadata = {
  title: 'Verification demo',
  description: 'See how BriefReady catches AI-fabricated quotes with a simple, transparent substring check.',
}

export default function VerifyDemoPage() {
  return (
    <main id="main" className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-12 sm:px-6 lg:py-16">
      <PageHeader
        eyebrow="Verification demo"
        title="Catching fabricated quotes"
        description="The AI claims five quotes support its findings. Three really appear in the request, two were made up. Run the check to see which survive."
      />
      <VerifyDemo />
    </main>
  )
}
