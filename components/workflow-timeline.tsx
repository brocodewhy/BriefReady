'use client'

import {
  ClipboardPaste,
  FileText,
  Layers,
  ScanSearch,
  SearchCheck,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { MarkerCheck, MarkerNote } from '@/components/marker-annotations'
import { cn } from '@/lib/utils'

export type WorkflowStep = {
  number: string
  title: string
  description: string
  note: string
  iconName: 'paste' | 'scan' | 'layers' | 'verify' | 'brief'
}

const ICONS: Record<WorkflowStep['iconName'], LucideIcon> = {
  paste: ClipboardPaste,
  scan: ScanSearch,
  layers: Layers,
  verify: SearchCheck,
  brief: FileText,
}

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    number: '01',
    title: 'Paste request',
    description: 'The original client message goes in as-is.',
    note: 'raw text',
    iconName: 'paste',
  },
  {
    number: '02',
    title: 'AI analysis',
    description: 'The model reads the request and extracts requirements.',
    note: 'extracts scope',
    iconName: 'scan',
  },
  {
    number: '03',
    title: 'Classify requirements',
    description: 'Each item is marked Confirmed, Unclear, or Missing.',
    note: '3 buckets',
    iconName: 'layers',
  },
  {
    number: '04',
    title: 'Verify quotes',
    description: 'Code checks every supporting phrase against the request.',
    note: 'zero guesswork',
    iconName: 'verify',
  },
  {
    number: '05',
    title: 'Generate brief',
    description: 'A draft brief, questions, and checklist for review.',
    note: 'ready to send!',
    iconName: 'brief',
  },
]

function StepIllustration({ stepIndex, active }: { stepIndex: number; active: boolean }) {
  if (stepIndex === 0) {
    return (
      <svg viewBox="0 0 64 28" fill="none" className="h-6 w-14 text-dark-accent" aria-hidden="true">
        <rect x="2" y="4" width="60" height="20" rx="5" className="fill-primary-container/70 stroke-dark-accent/40" strokeWidth="1.2" />
        <line x1="9" y1="11" x2="40" y2="11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={active ? 'opacity-100' : 'opacity-60'} />
        <line x1="9" y1="17" x2="29" y2="17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      </svg>
    )
  }
  if (stepIndex === 1) {
    return (
      <svg viewBox="0 0 64 28" fill="none" className="h-6 w-14 text-dark-accent" aria-hidden="true">
        <circle cx="14" cy="14" r="6" stroke="currentColor" strokeWidth="1.8" strokeDasharray="3 2" className={active ? 'animate-[spin_8s_linear_infinite]' : ''} style={{ transformOrigin: '14px 14px' }} />
        <path d="M 24 14 L 56 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="4 4" />
        <circle cx="56" cy="14" r="3" fill="currentColor" />
      </svg>
    )
  }
  if (stepIndex === 2) {
    return (
      <svg viewBox="0 0 64 28" fill="none" className="h-6 w-14" aria-hidden="true">
        <rect
          x="4"
          y="7"
          width="15"
          height="14"
          rx="4"
          className="fill-status-confirmed-surface stroke-status-confirmed"
          strokeWidth="1.2"
          style={{
            transform: active ? 'translateY(-2px)' : 'translateY(0)',
            transition: 'transform 320ms ease',
          }}
        />
        <rect
          x="24"
          y="7"
          width="15"
          height="14"
          rx="4"
          className="fill-status-unclear-surface stroke-status-unclear"
          strokeWidth="1.2"
          style={{
            transform: active ? 'translateY(1px)' : 'translateY(0)',
            transition: 'transform 320ms ease 80ms',
          }}
        />
        <rect
          x="44"
          y="7"
          width="15"
          height="14"
          rx="4"
          className="fill-status-missing-surface stroke-status-missing"
          strokeWidth="1.2"
          style={{
            transform: active ? 'translateY(-2px)' : 'translateY(0)',
            transition: 'transform 320ms ease 160ms',
          }}
        />
      </svg>
    )
  }
  if (stepIndex === 3) {
    return (
      <svg viewBox="0 0 64 28" fill="none" className="h-6 w-14 text-status-confirmed" aria-hidden="true">
        <rect x="3" y="5" width="38" height="18" rx="4" className="fill-status-confirmed-surface stroke-status-confirmed/50" strokeWidth="1.2" />
        <path d="M 10 14 L 33 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        <circle cx="50" cy="14" r="8" className="fill-status-confirmed-surface stroke-status-confirmed" strokeWidth="1.5" />
        <path d="M 46.5 14 L 49 16.5 L 54 11.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
  return (
    <div className="relative flex items-center gap-1.5">
      <MarkerCheck tone="green" className="size-6" />
      <span
        className={cn(
          'inline-block size-2 rounded-full bg-status-confirmed transition-transform duration-500',
          active ? 'scale-125 opacity-100' : 'scale-75 opacity-40',
        )}
        aria-hidden="true"
      />
    </div>
  )
}

export function WorkflowTimeline({
  steps = WORKFLOW_STEPS,
  compact = false,
}: {
  steps?: WorkflowStep[]
  compact?: boolean
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const stepRefs = useRef<(HTMLLIElement | null)[]>([])
  const [revealedCount, setRevealedCount] = useState(0)
  const [activeStep, setActiveStep] = useState(0)
  const [scrollProgress, setScrollProgress] = useState(0)

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      setRevealedCount(steps.length)
      setScrollProgress(1)
      return
    }

    const container = containerRef.current
    if (!container) return
    let isNearViewport = false
    let frame = 0

    const updateProgress = () => {
      frame = 0
      if (!isNearViewport) return
      const rect = container.getBoundingClientRect()
      const viewportH = window.innerHeight
      // Progress reaches 0 when container enters bottom, 1 when container reaches upper half
      const raw = (viewportH * 0.85 - rect.top) / (rect.height + viewportH * 0.1)
      const clamped = Math.max(0, Math.min(1, raw))
      setScrollProgress(clamped)

      if (rect.top < viewportH * 0.9 && rect.bottom > 0) {
        setRevealedCount(steps.length)
      }

      const activeIdx = Math.min(steps.length - 1, Math.max(0, Math.floor(clamped * steps.length)))
      setActiveStep(activeIdx)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isNearViewport = entry.isIntersecting
          if (entry.isIntersecting) {
            setRevealedCount(steps.length)
            updateProgress()
          }
        })
      },
      { threshold: 0, rootMargin: '18% 0px 18% 0px' },
    )

    observer.observe(container)
    const requestUpdate = () => {
      if (frame || !isNearViewport) return
      frame = window.requestAnimationFrame(updateProgress)
    }
    window.addEventListener('scroll', requestUpdate, { passive: true })
    window.addEventListener('resize', requestUpdate, { passive: true })

    return () => {
      observer.disconnect()
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('resize', requestUpdate)
    }
  }, [steps.length])

  const pathTotal = 1000
  const dashOffset = pathTotal * (1 - Math.max(0.08, scrollProgress))

  return (
    <div ref={containerRef} className="relative flex flex-col gap-6" data-workflow-timeline>
      {/* Top interactive progress bar & step readout */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-dark-outline bg-dark-surface px-5 py-3.5 shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-container px-3 py-1 font-label text-label-sm font-bold text-primary">
            <span className="size-2 rounded-full bg-dark-accent animate-pulse" aria-hidden="true" />
            Step {activeStep + 1} of {steps.length}
          </span>
          <span className="font-body text-body-sm font-bold text-dark-heading">
            {steps[activeStep]?.title}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-2 w-32 overflow-hidden rounded-full bg-outline sm:w-44" aria-hidden="true">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-dark-accent transition-all duration-300 ease-out"
              style={{ width: `${((activeStep + 1) / steps.length) * 100}%` }}
            />
          </div>
          <MarkerNote tone="teal" className="hidden text-[17px] sm:inline-flex">
            guided flow
          </MarkerNote>
        </div>
      </div>

      {/* Connecting SVG line on desktop */}
      <div className="relative">
        <svg
          viewBox="0 0 1000 40"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute left-[8%] right-[8%] top-[50px] z-0 hidden h-10 w-[84%] lg:block"
        >
          <path
            d="M 0 20 C 120 4, 200 36, 320 20 C 440 4, 560 36, 680 20 C 800 4, 900 30, 1000 20"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            className="text-outline-strong"
          />
          <path
            d="M 0 20 C 120 4, 200 36, 320 20 C 440 4, 560 36, 680 20 C 800 4, 900 30, 1000 20"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={pathTotal}
            strokeDashoffset={dashOffset}
            className="text-dark-accent transition-[stroke-dashoffset] duration-300 ease-out"
          />
        </svg>

        {/* Vertical connecting line on mobile/tablet */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-8 left-7 top-8 w-0.5 bg-outline lg:hidden"
        >
          <div
            className="w-full bg-gradient-to-b from-primary to-dark-accent transition-all duration-300"
            style={{ height: `${Math.max(12, scrollProgress * 100)}%` }}
          />
        </div>

        <ol className="relative z-10 grid grid-cols-1 items-stretch gap-4 pl-10 sm:gap-5 lg:grid-cols-5 lg:pl-0">
          {steps.map((step, index) => {
            const Icon = ICONS[step.iconName]
            const isRevealed = index < revealedCount
            const isActive = index === activeStep
            const isCompleteStep = index === steps.length - 1

            // Step-specific entrance personality:
            // Step 1: subtle scale & fade
            // Step 2: slide & line starts drawing
            // Step 3: animated illustration
            // Step 4: subtle 3D card tilt-settle
            // Step 5: completion celebration pulse
            const stepTransform = !isRevealed
              ? index === 0
                ? 'scale(0.91) translateY(14px)'
                : index === 3
                  ? 'perspective(700px) rotateX(8deg) translateY(18px)'
                  : 'translateY(18px) scale(0.96)'
              : isActive
                ? 'translateY(-4px) scale(1.015)'
                : 'translateY(0) scale(1)'

            return (
              <li
                key={step.title}
                ref={(el) => {
                  stepRefs.current[index] = el
                }}
                onMouseEnter={() => setActiveStep(index)}
                onClick={() => setActiveStep(index)}
                className={cn(
                  'group relative flex cursor-pointer flex-col justify-between gap-4 rounded-2xl border p-5 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                  isActive
                    ? 'border-dark-accent/60 bg-surface shadow-[0_18px_40px_-20px_rgba(20,184,166,0.38)] ring-1 ring-dark-accent/25'
                    : 'border-outline bg-surface/95 card-shadow hover:border-dark-accent/40',
                  isCompleteStep && isRevealed && isActive && 'ring-2 ring-status-confirmed/35',
                )}
                style={{
                  opacity: isRevealed ? 1 : 0,
                  transform: stepTransform,
                  transitionDelay: `${index * 65}ms`,
                }}
              >
                {/* Mobile timeline dot */}
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute -left-[2.15rem] top-7 size-3.5 rounded-full border-2 transition-all duration-300 lg:hidden',
                    isActive
                      ? 'scale-125 border-dark-accent bg-dark-accent shadow-[0_0_0_4px_rgba(20,184,166,0.2)]'
                      : isRevealed
                        ? 'border-dark-accent bg-surface'
                        : 'border-outline-strong bg-surface',
                  )}
                />

                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-display text-label-sm font-bold tabular-nums transition-colors duration-300',
                        isActive
                          ? 'border-dark-accent/40 bg-dark-accent text-on-dark-accent'
                          : 'border-primary/25 bg-primary-container text-primary',
                      )}
                    >
                      <span className="sr-only">Step </span>
                      {step.number}
                    </span>

                    <span
                      className={cn(
                        'flex size-10 items-center justify-center rounded-xl border transition-all duration-300',
                        isActive
                          ? 'border-dark-accent/40 bg-primary-container text-dark-accent scale-105'
                          : 'border-outline bg-background text-primary group-hover:border-dark-accent/30',
                      )}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-display text-title-md font-bold tracking-tight text-on-surface-strong">
                      {step.title}
                    </h3>
                    {!compact && (
                      <p className="font-body text-body-sm leading-relaxed text-on-surface">
                        {step.description}
                      </p>
                    )}
                    {compact && (
                      <p className="font-body text-[14px] leading-snug text-on-surface-muted">
                        {step.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-outline/80 pt-3">
                  <StepIllustration stepIndex={index} active={isActive || isRevealed} />
                  <MarkerNote
                    tone={isCompleteStep ? 'green' : 'charcoal'}
                    className="text-[16px] opacity-85"
                  >
                    {step.note}
                  </MarkerNote>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
