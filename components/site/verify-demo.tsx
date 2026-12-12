'use client'

import { CircleCheck, CircleX, Play, RotateCcw } from 'lucide-react'
import { Fragment, useState } from 'react'
import { StatusPill } from '@/components/site/status-pill'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const SAMPLE_REQUEST =
  "Hi! We run a small yoga studio called Lotus Flow. We'd like a new website with a class timetable and an online booking form. Please use our green and white brand colours. It needs to work well on phones. We hope to launch before the end of March."

const CLAIMED_QUOTES = [
  { id: 'q1', requirement: 'Class timetable and booking', quote: 'a class timetable and an online booking form' },
  { id: 'q2', requirement: 'Integration with existing software', quote: 'connect it to our Mindbody account' },
  { id: 'q3', requirement: 'Brand colours', quote: 'use our green and white brand colours' },
  { id: 'q4', requirement: 'Fixed budget', quote: 'Our budget is £2,000' },
  { id: 'q5', requirement: 'Mobile friendly', quote: 'WORK WELL ON PHONES' },
]

function quoteExists(request: string, quote: string) {
  return request.toLowerCase().includes(quote.toLowerCase())
}

function highlightMatches(request: string, quotes: string[]) {
  const lower = request.toLowerCase()
  const ranges = quotes
    .map((quote) => {
      const start = lower.indexOf(quote.toLowerCase())
      return start === -1 ? null : { start, end: start + quote.length }
    })
    .filter((range): range is { start: number; end: number } => range !== null)
    .sort((a, b) => a.start - b.start)

  const parts: { text: string; match: boolean }[] = []
  let cursor = 0
  for (const range of ranges) {
    if (range.start < cursor) continue
    parts.push({ text: request.slice(cursor, range.start), match: false })
    parts.push({ text: request.slice(range.start, range.end), match: true })
    cursor = range.end
  }
  parts.push({ text: request.slice(cursor), match: false })
  return parts
}

export function VerifyDemo() {
  const [verified, setVerified] = useState(false)

  const results = CLAIMED_QUOTES.map((item) => ({ ...item, passed: quoteExists(SAMPLE_REQUEST, item.quote) }))
  const failedCount = results.filter((item) => !item.passed).length
  const requestParts = verified
    ? highlightMatches(
        SAMPLE_REQUEST,
        results.filter((item) => item.passed).map((item) => item.quote),
      )
    : [{ text: SAMPLE_REQUEST, match: false }]

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
      <section aria-labelledby="sample-title" className="flex flex-col gap-4">
        <h2 id="sample-title" className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
          Client request
        </h2>
        <blockquote className="rounded-xl border border-border bg-card p-5 leading-relaxed">
          {requestParts.map((part, index) => (
            <Fragment key={index}>
              {part.match ? (
                <mark className="rounded bg-success/20 px-0.5 text-foreground">{part.text}</mark>
              ) : (
                part.text
              )}
            </Fragment>
          ))}
        </blockquote>
        <div className="rounded-xl border border-border bg-secondary p-4">
          <p className="text-sm text-muted-foreground">The check, in full:</p>
          <pre className="mt-2 overflow-x-auto font-mono text-sm text-foreground">
            <code>{'request.toLowerCase()\n  .includes(quote.toLowerCase())'}</code>
          </pre>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button size="lg" onClick={() => setVerified(true)} disabled={verified}>
            <Play aria-hidden="true" />
            Run verification
          </Button>
          {verified ? (
            <Button size="lg" variant="outline" onClick={() => setVerified(false)}>
              <RotateCcw aria-hidden="true" />
              Reset
            </Button>
          ) : null}
        </div>
      </section>

      <section aria-labelledby="claims-title" className="flex flex-col gap-4">
        <h2 id="claims-title" className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
          AI-claimed quotes
        </h2>

        <div aria-live="polite" className="min-h-0">
          {verified ? (
            <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm leading-relaxed">
              {`${results.length - failedCount} of ${results.length} quotes found in the request. `}
              <span className="font-medium text-destructive">
                {`${failedCount} failed and lose their Confirmed status. They are flagged for human review.`}
              </span>
            </p>
          ) : null}
        </div>

        <ul className="flex flex-col gap-3">
          {results.map((item) => {
            const failed = verified && !item.passed
            return (
              <li
                key={item.id}
                className={cn(
                  'flex flex-col gap-3 rounded-xl border bg-card p-5 transition-colors',
                  !verified && 'border-border',
                  verified && item.passed && 'border-success/40',
                  failed && 'border-destructive/50',
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {failed ? (
                      <span className="inline-flex items-center rounded-full bg-destructive/12 px-2.5 py-0.5 text-sm font-medium text-destructive ring-1 ring-inset ring-destructive/30">
                        <s>Confirmed</s>
                        <span className="sr-only">, status removed</span>
                      </span>
                    ) : (
                      <StatusPill status="confirmed" />
                    )}
                    <span className="font-medium">{item.requirement}</span>
                  </div>
                  {verified ? (
                    item.passed ? (
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-success/12 px-2 py-0.5 font-mono text-sm text-success">
                        <CircleCheck className="size-4" aria-hidden="true" />
                        Pass
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-destructive/12 px-2 py-0.5 font-mono text-sm text-destructive">
                        <CircleX className="size-4" aria-hidden="true" />
                        Fail
                      </span>
                    )
                  ) : (
                    <span className="font-mono text-sm text-muted-foreground">Not checked</span>
                  )}
                </div>
                <p className="rounded-lg bg-secondary px-4 py-2.5 font-mono text-sm leading-relaxed">{`“${item.quote}”`}</p>
                {failed ? (
                  <p className="text-sm leading-relaxed text-destructive">
                    Phrase not found in the request. Flagged for review.
                  </p>
                ) : null}
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
