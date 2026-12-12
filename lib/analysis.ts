import type { AnalysisResult, MissingDecision, Requirement } from './schema'

export const MAX_REQUEST_LENGTH = 5000
const MIN_REQUEST_LENGTH = 20
const TBC = 'To be confirmed'

export async function analyseRequest(text: string): Promise<AnalysisResult> {
  if (text.trim().length < MIN_REQUEST_LENGTH) {
    throw new Error(
      `The request is too short to analyse. Paste at least ${MIN_REQUEST_LENGTH} characters of the client's message.`,
    )
  }

  let res: Response
  try {
    res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ request: text }),
    })
  } catch {
    throw new Error('Could not reach the server. Check your connection and retry.')
  }

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(data?.error ?? 'Something went wrong. Please try again.')
  }
  return data as AnalysisResult
}

export function isQuoteVerified(requirement: Requirement, requestText: string) {
  return !requirement.flagged && !!requirement.quote && requestText.includes(requirement.quote)
}

export function impactScore(decision: MissingDecision) {
  const impact = decision.impact as MissingDecision['impact'] | undefined
  if (!impact) return 0
  return impact.cost + impact.scope + impact.time
}

export function rankDecisions(decisions: MissingDecision[]) {
  return [...decisions].sort((a, b) => impactScore(b) - impactScore(a))
}

export function decisionToRequirement(decision: MissingDecision): Requirement {
  return {
    id: decision.id,
    text: decision.decision,
    category: 'Missing decision',
    status: 'missing',
    quote: null,
    reason: decision.reason,
    clarification: decision.question,
  }
}

export function buildDraftBrief(result: AnalysisResult) {
  const confirmed = result.requirements.filter((r) => r.status === 'confirmed' && !r.flagged)
  const unresolvedFields = Array.from(
    new Set([
      ...result.requirements
        .filter((r) => r.status !== 'confirmed' || r.flagged)
        .map((r) => r.category),
      ...result.missingDecisions.map((d) => d.decision),
    ]),
  ).filter((field) => !confirmed.some((r) => r.category === field))

  return [
    'PROJECT BRIEF — DRAFT',
    'Built from confirmed details only. Review before sending to the client.',
    '',
    'CONFIRMED',
    ...(confirmed.length
      ? confirmed.map((r) => `- ${r.category}: ${r.text}`)
      : ['- Nothing confirmed yet']),
    '',
    'OPEN FIELDS',
    ...unresolvedFields.map((field) => `- ${field}: ${TBC}`),
  ].join('\n')
}

export type ChecklistItem = { id: string; label: string; done: boolean }

export function buildChecklist(result: AnalysisResult): ChecklistItem[] {
  const fromRequirements = result.requirements.map((r) => ({
    id: r.id,
    label:
      r.status === 'confirmed' && !r.flagged
        ? r.text
        : `${r.text} — ${r.flagged ? 'unverified' : TBC.toLowerCase()}`,
    done: false,
  }))
  const fromDecisions = result.missingDecisions.map((d) => ({
    id: d.id,
    label: `${d.decision} — ${TBC.toLowerCase()}`,
    done: false,
  }))
  return [...fromRequirements, ...fromDecisions]
}