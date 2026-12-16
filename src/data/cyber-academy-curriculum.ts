// The cyber academy tracks and their references live in
// content/curriculum/cyber.json.

import cyberJson from '../../content/curriculum/cyber.json'

export type CyberDiagramKind = 'cia' | 'risk' | 'network' | 'identity' | 'web' | 'session' | 'logs' | 'incident' | 'evidence' | 'secure-build'

export type CyberLesson = {
  id: string
  title: string
  minutes: number
  summary: string
  diagram: CyberDiagramKind
  sections: { heading: string; body: string }[]
  example: { label: string; code: string; note: string }
  keyPoints: string[]
  quiz: { question: string; options: string[]; answer: number; explanation: string }
}

export type CyberTrack = {
  id: string
  title: string
  description: string
  level: 'مبتدئ' | 'متوسط'
  lessons: CyberLesson[]
}

type CyberFile = {
  tracks: CyberTrack[]
  references: { title: string; url: string; description: string }[]
}

const cyber = cyberJson as unknown as CyberFile

export const cyberTracks: CyberTrack[] = cyber.tracks
export const cyberReferences = cyber.references
