import { describe, expect, it } from 'vitest'
import { calculateRisk, canChooseIncidentStep, classifyTrainingEvents, incidentOrder, nextIncidentStep } from '../cyber-labs'

describe('defensive cyber training labs', () => {
  it('keeps risk scores within the 1–25 likelihood-impact scale', () => {
    expect(calculateRisk(1, 1)).toEqual({ score: 1, level: 'low' })
    expect(calculateRisk(3, 2)).toEqual({ score: 6, level: 'low' })
    expect(calculateRisk(3, 3)).toEqual({ score: 9, level: 'medium' })
    expect(calculateRisk(5, 3)).toEqual({ score: 15, level: 'high' })
    expect(calculateRisk(99, -10)).toEqual({ score: 5, level: 'low' })
    expect(calculateRisk(Number.NaN, 5)).toEqual({ score: 5, level: 'low' })
  })

  it('requires the incident response learning sequence without skipping', () => {
    expect(incidentOrder).toEqual(['record', 'preserve', 'contain', 'recover', 'review'])
    expect(nextIncidentStep([])).toBe('record')
    expect(nextIncidentStep(['record', 'preserve'])).toBe('contain')
    expect(canChooseIncidentStep([], 'preserve')).toBe(false)
    expect(canChooseIncidentStep(['record'], 'preserve')).toBe(true)
    expect(canChooseIncidentStep(['record', 'preserve'], 'review')).toBe(false)
    expect(canChooseIncidentStep(['record', 'preserve', 'contain', 'recover'], 'review')).toBe(true)
    expect(nextIncidentStep([...incidentOrder])).toBeNull()
  })

  it('only flags the synthetic training events marked for review', () => {
    const events = [
      { time: '09:15:00Z', flag: false, type: 'LOGIN_FAILED' },
      { time: '09:18:04Z', flag: true, type: 'LOGIN_SUCCESS' },
      { time: '09:19:31Z', flag: true, type: 'PROFILE_CHANGE' },
    ]
    expect(classifyTrainingEvents(events).map(event => event.type)).toEqual(['LOGIN_SUCCESS', 'PROFILE_CHANGE'])
  })
})
