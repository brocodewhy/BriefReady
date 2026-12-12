export type Requirement = {
  id: string
  text: string
  category: string
  status: 'confirmed' | 'unclear' | 'missing'
  quote: string | null
  reason: string
  clarification: string | null
  flagged?: boolean
}

export type MissingDecision = {
  id: string
  decision: string
  question: string
  impact: { cost: number; scope: number; time: number }
  reason: string
}

export type AnalysisResult = {
  requirements: Requirement[]
  missingDecisions: MissingDecision[]
}

export type RequirementStatus = Requirement['status']
