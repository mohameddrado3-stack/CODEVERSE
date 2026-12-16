import { useEffect, useState } from 'react'
import { storageStatus, type StorageStatus as Status } from '../lib/appStorage'

const mb = (bytes: number) => (bytes / 1024 / 1024).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0) + ' م.ب'

// Where his work is kept, whether the phone has promised not to clear it, and any key that could not be
// read (kept aside, never deleted). Plain words: no key names, no technical terms.
export default function StorageStatus() {
  const [status, setStatus] = useState<Status | null>(null)
  useEffect(() => { void storageStatus().then(setStatus) }, [])
  if (!status) return null
  const safe = status.backend === 'indexeddb'
  return (
    <section className="storage-status" aria-label="حالة التخزين">
      <strong>تقدمك محفوظ على جهازك</strong>
      <p>
        {safe ? 'التخزين شغّال بشكل سليم' : 'التخزين الاحتياطي شغّال'}
        {status.persisted === true ? '، والجهاز وعد ما يمسحش بياناتك لوحده' : status.persisted === false ? '، ولسه الجهاز ما وعدش بحفظها لو المساحة قلّت' : ''}
        {status.usageBytes != null && status.quotaBytes ? '. المستخدم ' + mb(status.usageBytes) + ' من ' + mb(status.quotaBytes) : ''}.
      </p>
      {status.corrupt.length > 0 && <p role="alert" className="storage-status-warning">في {status.corrupt.length} حاجة محفوظة اتلخبطت وماقدرناش نقراها، وفضلت محفوظة على جنب من غير ما تتمسح. باقي تقدمك سليم.</p>}
      {status.failed.length > 0 && <p className="storage-status-warning">في {status.failed.length} حاجة لسه ما اتنقلتش للتخزين الجديد، وفضلت في مكانها القديم محفوظة.</p>}
      {status.writeFailures > 0 && <p role="alert" className="storage-status-warning">مساحة الجهاز مش كفاية لحفظ آخر تقدمك. فضّي مساحة وافتح التطبيق تاني.</p>}
    </section>
  )
}
