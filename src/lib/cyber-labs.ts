export type RiskLevel = 'low' | 'medium' | 'high'
export type TrainingEvent = { flag: boolean; [key: string]: unknown }

export const incidentOrder = ['record', 'preserve', 'contain', 'recover', 'review'] as const
export type IncidentStep = typeof incidentOrder[number]

export function calculateRisk(likelihood: number, impact: number): { score: number; level: RiskLevel } {
  const safeLikelihood = Number.isFinite(likelihood) ? Math.min(5, Math.max(1, Math.round(likelihood))) : 1
  const safeImpact = Number.isFinite(impact) ? Math.min(5, Math.max(1, Math.round(impact))) : 1
  const score = safeLikelihood * safeImpact
  return { score, level: score >= 15 ? 'high' : score >= 7 ? 'medium' : 'low' }
}

export function nextIncidentStep(sequence: readonly string[]): IncidentStep | null {
  if (sequence.length >= incidentOrder.length) return null
  const expected = incidentOrder[sequence.length]
  return sequence.every((step, index) => step === incidentOrder[index]) ? expected : null
}

export function canChooseIncidentStep(sequence: readonly string[], chosen: string): boolean {
  const expected = nextIncidentStep(sequence)
  return expected !== null && chosen === expected && !sequence.includes(chosen)
}

export function classifyTrainingEvents<T extends TrainingEvent>(events: readonly T[]): T[] {
  return events.filter(event => event.flag)
}
