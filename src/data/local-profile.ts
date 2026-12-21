import { appStorage } from '../lib/appStorage'

// The profile is local and deliberately minimal: a name is required, while an email
// address is optional and is never used as an authentication credential.
export type LocalProfile = {
  name: string
  email: string
  updatedAt: number
}

export const LOCAL_PROFILE_KEY = 'codeverse-local-profile-v1'
export const EMAIL_PATTERN = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i

export const normaliseLocalProfile = (value: unknown): LocalProfile | null => {
  if (!value || typeof value !== 'object' || !('name' in value)) return null
  const name = typeof value.name === 'string' ? value.name.trim().replace(/\s+/g, ' ').slice(0, 50) : ''
  const emailValue = 'email' in value && typeof value.email === 'string' ? value.email.trim().toLowerCase() : ''
  if (name.length < 2 || emailValue.length > 254 || (emailValue !== '' && !EMAIL_PATTERN.test(emailValue))) return null
  const stamp = 'updatedAt' in value && typeof value.updatedAt === 'number' && Number.isFinite(value.updatedAt)
    ? value.updatedAt
    : Date.now()
  return { name, email: emailValue, updatedAt: stamp }
}

// Closing the dialog is a decision the learner made, and it has to survive the next launch.
export const LOCAL_PROFILE_DISMISSED_KEY = 'codeverse-local-profile-dismissed-v1'

export const profileDialogDismissed = (): boolean => {
  try {
    return appStorage.getItem(LOCAL_PROFILE_DISMISSED_KEY) === 'yes'
  } catch {
    return false
  }
}

export const dismissProfileDialog = (): void => {
  try {
    appStorage.setItem(LOCAL_PROFILE_DISMISSED_KEY, 'yes')
  } catch {
    // The dialog stays closed for this session either way.
  }
}

export const readLocalProfile = (): LocalProfile | null => {
  try {
    return normaliseLocalProfile(JSON.parse(appStorage.getItem(LOCAL_PROFILE_KEY) ?? 'null'))
  } catch {
    return null
  }
}

// Writes, then reads back. A storage write that silently fails is reported to the learner.
export const writeLocalProfile = (profile: LocalProfile): { profile: LocalProfile | null; error: string | null } => {
  const validProfile = normaliseLocalProfile(profile)
  if (!validProfile) return { profile: null, error: 'راجع الاسم والبريد ثم حاول مرة أخرى.' }
  try {
    appStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(validProfile))
  } catch {
    return { profile: null, error: 'تعذر حفظ الملف على هذا الجهاز. تحقق من مساحة التخزين ثم حاول مرة أخرى.' }
  }
  const stored = readLocalProfile()
  if (!stored) return { profile: null, error: 'لم يتم تأكيد حفظ الملف. حاول مرة أخرى.' }
  return { profile: stored, error: null }
}
