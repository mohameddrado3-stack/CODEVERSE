import { appStorage } from '../lib/appStorage'
// A profile only needs a name. Email is optional and may use any provider.
// One definition of a valid local profile, shared by the dialog that writes it
// and the app that reads it back. Two copies of this rule is how a profile gets
// saved and then rejected on the next launch, which asks the learner to fill it
// in again every time they open the app.
export type LocalProfile = {
  name: string
  email: string
  updatedAt: number
}

export const LOCAL_PROFILE_KEY = 'codeverse-local-profile-v1'
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const normaliseLocalProfile = (value: unknown): LocalProfile | null => {
  if (!value || typeof value !== 'object' || !('name' in value)) return null
  const name = typeof value.name === 'string' ? value.name.trim().replace(/\s+/g, ' ').slice(0, 50) : ''
  const email = 'email' in value && typeof value.email === 'string' ? value.email.trim().toLowerCase().slice(0, 254) : ''
  if (name.length < 2 || (email.length > 0 && (email.length > 254 || !EMAIL_PATTERN.test(email)))) return null
  const stamp = 'updatedAt' in value && typeof value.updatedAt === 'number' && Number.isFinite(value.updatedAt)
    ? value.updatedAt
    : Date.now()
  return { name, email, updatedAt: stamp }
}

// Closing the dialog is a decision the learner made, and it has to survive the next launch. Without
// this, closing it with the X or «لاحقًا» only hid it until the app was opened again, so a learner who
// deliberately skipped it was asked the same question every single time.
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

// Writes, then reads back. A storage write that silently fails is the other way
// this screen comes back on every launch, so a failed save now says so.
export const writeLocalProfile = (profile: LocalProfile): { profile: LocalProfile | null; error: string | null } => {
  const candidate = normaliseLocalProfile(profile)
  if (!candidate) return { profile: null, error: 'راجع الاسم والبريد الإلكتروني وحاول تاني.' }
  try {
    appStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(candidate))
  } catch {
    return { profile: null, error: 'مش قادرين نحفظ الملف على الجهاز. اتأكد إن فيه مساحة وحاول تاني.' }
  }
  const stored = readLocalProfile()
  if (!stored) return { profile: null, error: 'الحفظ ما اتأكدش. حاول تاني.' }
  return { profile: stored, error: null }
}
