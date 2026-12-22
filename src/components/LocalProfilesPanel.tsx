import { useEffect, useState } from 'react'
import { Check, Plus, Users } from 'lucide-react'
import { flushStorage, getActiveProfileId } from '../lib/appStorage'
import { activateProfileSlot, createProfileSlot, listProfileSlots, type LocalProfileSlot } from '../lib/profile-store'

export default function LocalProfilesPanel() {
  const [profiles, setProfiles] = useState<LocalProfileSlot[]>([])
  const [activeId, setActiveId] = useState(getActiveProfileId())
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const slots = listProfileSlots()
    setProfiles(slots)
    setActiveId(getActiveProfileId())
  }, [])

  const switchTo = async (id: string) => {
    if (busy || id === activeId) return
    setBusy(true); setError('')
    await flushStorage()
    if (!activateProfileSlot(id)) { setError('تعذر فتح الملف المحدد.'); setBusy(false); return }
    window.location.reload()
  }

  const create = async () => {
    if (busy) return
    const label = name.trim().replace(/\s+/g, ' ').slice(0, 50)
    if (label.length < 2) { setError('اكتب اسمًا من حرفين على الأقل.'); return }
    setBusy(true); setError('')
    await flushStorage()
    const result = createProfileSlot(label)
    if (!result.profile) { setError(result.error ?? 'تعذر إنشاء الملف.'); setBusy(false); return }
    window.location.reload()
  }

  return (
    <section className="local-profiles-panel" aria-label="الملفات المحلية">
      <div className="local-profiles-heading"><Users size={17} /><strong>ملفات مستقلة على الجهاز</strong><span>{profiles.length}/8</span></div>
      <p className="local-profiles-note">كل ملف له تقدمه ومشاريعه ومحادثاته الخاصة. التبديل لا يخلط البيانات بين الملفات.</p>
      <div className="local-profiles-list">
        {profiles.map(profile => <button key={profile.id} type="button" className={profile.id === activeId ? 'local-profile-slot active' : 'local-profile-slot'} onClick={() => void switchTo(profile.id)} disabled={busy || profile.id === activeId}>
          <span>{profile.label}</span>{profile.id === activeId ? <small><Check size={13} /> الحالي</small> : <small>فتح</small>}
        </button>)}
      </div>
      <div className="local-profile-create">
        <label htmlFor="local-profile-slot-name">إنشاء ملف جديد</label>
        <div><input id="local-profile-slot-name" maxLength={50} value={name} onChange={event => setName(event.target.value)} placeholder="اسم صاحب الملف" disabled={busy || profiles.length >= 8} /><button type="button" onClick={() => void create()} disabled={busy || profiles.length >= 8}><Plus size={16} /> إنشاء</button></div>
      </div>
      {error && <p className="local-profiles-error" role="alert">{error}</p>}
      <p className="local-profiles-warning">دي ملفات محلية للتنظيم ومنع خلط التقدم، وليست حسابات مؤمّنة بكلمة مرور أو تشفير مستقل. أي شخص يقدر يفتح التطبيق على نفس الجهاز قد يقدر يبدّل بينها.</p>
    </section>
  )
}
