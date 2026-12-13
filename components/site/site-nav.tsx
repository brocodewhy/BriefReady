'use client'

import Link from 'next/link'
import { cn } from '@/lib/utils'

const focusRing =
  'outline-none focus-visible:ring-2 focus-visible:ring-dark-accent focus-visible:ring-offset-2 focus-visible:ring-offset-dark-bg'

export function SiteNav() {
  return (
    <header className="sticky top-3 z-40 px-3 sm:px-6">
      <div className="glass-nav mx-auto flex max-w-[1152px] items-center justify-between gap-4 rounded-2xl px-4 py-3 sm:px-5">
        <Link
          href="/"
          className={cn('rounded-sm font-display text-title-lg font-extrabold tracking-tight', focusRing)}
        >
          <span className="text-dark-heading">Brief</span><span className="text-dark-accent">Ready</span>
        </Link>
        <aside className="disclaimer-orbit group relative flex max-w-[min(70vw,620px)] items-center gap-3 overflow-hidden rounded-full border border-dark-accent/20 bg-primary-container/70 px-4 py-2.5 shadow-[0_10px_30px_-18px_rgba(15,118,110,0.5)] sm:px-5" aria-label="Important disclaimer">
          <span className="disclaimer-pulse relative flex size-7 shrink-0 items-center justify-center rounded-full bg-dark-accent text-[11px] font-extrabold text-on-dark-accent" aria-hidden="true">AI</span>
          <p className="relative font-editorial text-[15px] leading-tight text-dark-heading sm:text-[17px]">
            AI results are drafts <span className="hidden sm:inline">for human review.</span><span className="sm:hidden">— reviewed by people.</span>
          </p>
          <span className="disclaimer-sheen" aria-hidden="true" />
        </aside>
      </div>
    </header>
  )
}
