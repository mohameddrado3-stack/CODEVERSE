import {
  ACTIVE_PROFILE_KEY,
  DEFAULT_PROFILE_ID,
  PROFILE_REGISTRY_KEY,
  getActiveProfileId,
  setActiveProfileId,
} from './appStorage'
import { readLocalProfile } from '../data/local-profile'

export type LocalProfileSlot = { id: string; label: string; createdAt: number }
const MAX_PROFILES = 8

const cleanSlots = (value: unknown): LocalProfileSlot[] => {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is LocalProfileSlot => {
    if (!item || typeof item !== 'object') return false
    const candidate = item as Record<string, unknown>
    return typeof candidate.id === 'string' && /^[a-z0-9-]{1,48}$/.test(candidate.id)
      && typeof candidate.label === 'string' && candidate.label.trim().length >= 2
      && typeof candidate.createdAt === 'number' && Number.isFinite(candidate.createdAt)
  }).slice(0, MAX_PROFILES)
    .map(item => ({ id: item.id, label: item.label.trim().replace(/\s+/g, ' ').slice(0, 50), createdAt: item.createdAt }))
}

const writeSlots = (slots: LocalProfileSlot[]): boolean => {
  try {
    const serialized = JSON.stringify(slots)
    localStorage.setItem(PROFILE_REGISTRY_KEY, serialized)
    return localStorage.getItem(PROFILE_REGISTRY_KEY) === serialized
  } catch { return false }
}

// Run after storage hydration: the original single-user data is already in the default namespace.
export function ensureProfileRegistry(): LocalProfileSlot[] {
  let slots: LocalProfileSlot[] = []
  try { slots = cleanSlots(JSON.parse(localStorage.getItem(PROFILE_REGISTRY_KEY) ?? 'null')) } catch { slots = [] }
  if (!slots.length) {
    const oldProfile = readLocalProfile()
    slots = [{ id: DEFAULT_PROFILE_ID, label: oldProfile?.name ?? 'الملف الأساسي', createdAt: Date.now() }]
    writeSlots(slots)
  }
  if (!slots.some(slot => slot.id === getActiveProfileId())) setActiveProfileId(DEFAULT_PROFILE_ID)
  return slots
}

export const listProfileSlots = (): LocalProfileSlot[] => ensureProfileRegistry()

export function createProfileSlot(label: string): { profile: LocalProfileSlot | null; error: string | null } {
  const clean = label.trim().replace(/\s+/g, ' ').slice(0, 50)
  if (clean.length < 2) return { profile: null, error: 'اكتب اسمًا من حرفين على الأقل.' }
  const slots = ensureProfileRegistry()
  if (slots.length >= MAX_PROFILES) return { profile: null, error: 'وصلت للحد الأقصى: 8 ملفات على الجهاز.' }
  const bytes = new Uint8Array(12)
  try { crypto.getRandomValues(bytes) } catch { for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256) }
  const id = 'p-' + Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
  const profile = { id, label: clean, createdAt: Date.now() }
  if (!writeSlots([...slots, profile])) return { profile: null, error: 'تعذر حفظ قائمة الملفات على الجهاز.' }
  if (!setActiveProfileId(id)) return { profile: null, error: 'تم إنشاء الملف لكن تعذر التبديل إليه. أغلق التطبيق وافتحه مرة أخرى.' }
  return { profile, error: null }
}

export const activateProfileSlot = (id: string): boolean => {
  const slots = ensureProfileRegistry()
  if (!slots.some(slot => slot.id === id)) return false
  return setActiveProfileId(id)
}

export const currentProfileSlot = (): LocalProfileSlot =>
  ensureProfileRegistry().find(slot => slot.id === getActiveProfileId())
  ?? { id: DEFAULT_PROFILE_ID, label: 'الملف الأساسي', createdAt: 0 }
