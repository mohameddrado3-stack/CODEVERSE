import { useEffect, useState, type FormEvent } from 'react'
import { ShieldCheck, UserRound, X } from 'lucide-react'
import { GMAIL_PATTERN, normaliseLocalProfile, type LocalProfile } from '../data/local-profile'
import LocalProfilesPanel from './LocalProfilesPanel'

type Props = {
  open: boolean
  profile: LocalProfile | null
  onClose: () => void
  onSave: (profile: LocalProfile) => string | null
}

export default function LocalProfileDialog({ open, profile, onClose, onSave }: Props) {
  const [name, setName] = useState(profile?.name ?? '')
  const [email, setEmail] = useState(profile?.email ?? '')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setName(profile?.name ?? '')
    setEmail(profile?.email ?? '')
    setError('')
  }, [open, profile])

  if (!open) return null

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const cleanName = name.trim().replace(/\s+/g, ' ')
    const cleanEmail = email.trim().toLowerCase()
    if (cleanName.length < 2 || cleanName.length > 50) {
      setError('اكتب اسمًا شخصيًا من حرفين إلى 50 حرفًا.')
      return
    }
    if (!GMAIL_PATTERN.test(cleanEmail) || cleanEmail.length > 254) {
      setError('اكتب عنوان Gmail صحيحًا ينتهي بـ @gmail.com.')
      return
    }
    const candidate = normaliseLocalProfile({ name: cleanName, email: cleanEmail, updatedAt: Date.now() })
    if (!candidate) {
      setError('راجع الاسم والبريد ثم حاول مرة أخرى.')
      return
    }
    // The save is only finished when the profile can be read back; a failed
    // write used to close this dialog and ask again on the next launch.
    const failure = onSave(candidate)
    if (failure) setError(failure)
  }

  return (
    <div className="profile-dialog-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
      <section className="profile-dialog" role="dialog" aria-modal="true" aria-labelledby="profile-dialog-title" dir="rtl">
        <header className="profile-dialog-header">
          <span className="profile-dialog-symbol"><UserRound size={22} /></span>
          <button type="button" className="icon-button" onClick={onClose} aria-label="إغلاق"><X size={18} /></button>
        </header>
        <span className="profile-dialog-kicker">LOCAL MOBILE PROFILE</span>
        <h2 id="profile-dialog-title">{profile ? 'تعديل ملفك الشخصي' : 'جهّز ملفك الشخصي'}</h2>
        <p className="profile-dialog-lead">بيانات هذا الملف منفصلة عن بقية الملفات على نفس الجهاز. الاسم وGmail اختياريان للتعريف المحلي فقط، ولا يمثلان تسجيل دخول موثقًا.</p>
        <LocalProfilesPanel />
        <form onSubmit={submit} className="profile-dialog-form">
          <label htmlFor="profile-name">الاسم الشخصي</label>
          <input id="profile-name" autoComplete="name" maxLength={50} value={name} onChange={event => setName(event.target.value)} placeholder="اكتب اسمك" />
          <label htmlFor="profile-gmail">Gmail</label>
          <input id="profile-gmail" type="email" inputMode="email" autoComplete="email" maxLength={254} value={email} onChange={event => setEmail(event.target.value)} placeholder="name@gmail.com" dir="ltr" />
          {error && <p className="profile-dialog-error" role="alert">{error}</p>}
          <div className="profile-dialog-notice"><ShieldCheck size={17} /><p>الملف محلي ولا يتحقق من ملكية البريد. فصل الملفات يمنع خلط البيانات داخل التطبيق، لكنه ليس تشفيرًا أو حماية بكلمة مرور، وقد تشمل نسخة Android الاحتياطية بيانات WebView.</p></div>
          <div className="profile-dialog-actions">
            <button type="submit" className="primary-button">حفظ الملف الشخصي</button>
            <button type="button" className="secondary-button" onClick={onClose}>لاحقًا</button>
          </div>
        </form>
      </section>
    </div>
  )
}
