import { useRef, useState } from 'react'
import { allEntries, appStorage, flushStorage } from '../lib/appStorage'
import { buildBackup, parseBackup, planImport, type ImportPlan } from '../lib/progress-backup'
import { exportFile } from '../lib/share-file'

const LABELS: Record<string, string> = {
  'codeverse-learning-progress-v1': 'الدروس المكتملة',
  'codeverse-activity-days-v1': 'أيام النشاط',
  'codeverse-exam-history-v1': 'سجل الاختبارات',
  'codeverse-exam-records-v1': 'سجل الامتحانات',
  'codeverse-spaced-repetition-v1': 'بطاقات المراجعة',
  'codeverse-knowledge-mastered-v1': 'المعارف المتقنة',
  'codeverse-flashcards-v1': 'علامات البطاقات',
  'codeverse-mistakes-v1': 'أخطائي',
  'codeverse-completion-signals-v1': 'فتح الدروس وحل الأسئلة',
  'codeverse-studio-projects-v1': 'مشاريع المحرر',
}

// Save his progress to a file, and bring a file back without ever replacing what is already here.
export default function BackupPanel() {
  const input = useRef<HTMLInputElement>(null)
  const [plan, setPlan] = useState<ImportPlan | null>(null)
  const [message, setMessage] = useState('')

  const exportProgress = async () => {
    const { entries } = await allEntries()
    const outcome = await exportFile(JSON.stringify(buildBackup(entries)), 'codeverse-progress-' + new Date().toISOString().slice(0, 10) + '.json')
    setMessage(outcome === 'failed' ? 'تعذر حفظ الملف على الجهاز ده.' : outcome === 'cancelled' ? '' : 'تم حفظ نسخة من تقدمك في ملف.')
  }
  const pick = async (file: File | undefined) => {
    setMessage(''); setPlan(null)
    if (!file) return
    if (file.size > 30 * 1024 * 1024) { setMessage('الملف كبير زيادة عن اللزوم.'); return }
    const backup = parseBackup(await file.text())
    if (!backup) { setMessage('الملف ده مش نسخة تقدم من CODEVERSE، أو من نسخة أحدث من التطبيق.'); return }
    const { entries } = await allEntries()
    setPlan(planImport(entries, backup.entries))
  }
  const apply = async () => {
    if (!plan) return
    const { entries } = await allEntries()
    for (const [key, raw] of Object.entries(plan.merged)) if (entries[key] !== raw) appStorage.setItem(key, raw)
    await flushStorage()
    setPlan(null)
    setMessage('تم دمج النسخة مع تقدمك. هيتعمل تحديث للشاشة.')
    window.setTimeout(() => window.location.reload(), 900)
  }

  return (
    <section className="backup-panel" aria-label="نسخة من التقدم">
      <strong>نسخة من تقدمك</strong>
      <p>احفظ تقدمك في ملف، أو ارجع بملف من جهاز تاني. الاستيراد بيدمج مع اللي عندك ومابيمسحش حاجة، والأحدث بيكسب.</p>
      <div className="backup-actions">
        <button type="button" onClick={() => void exportProgress()}>حفظ نسخة</button>
        <button type="button" onClick={() => input.current?.click()}>استيراد نسخة</button>
        <input ref={input} type="file" accept="application/json,.json" hidden onChange={event => { void pick(event.target.files?.[0]); event.target.value = '' }} />
      </div>
      {plan && <div className="backup-preview" role="dialog" aria-label="معاينة الدمج">
        <strong>هيحصل كده لو كمّلت</strong>
        <p>هيتضاف {plan.totalAdded} عنصر جديد، ويتحدّث {plan.totalUpdated}، وفضل {plan.totalKept} زي ما هو.</p>
        <ul>{plan.keys.filter(k => k.added || k.updated).map(k => <li key={k.key}>{LABELS[k.key] ?? 'بيانات أخرى'}: {k.added ? 'أُضيف ' + k.added : ''}{k.added && k.updated ? '، ' : ''}{k.updated ? 'اتحدّث ' + k.updated : ''}</li>)}</ul>
        {plan.keys.some(k => k.unreadable) && <p className="storage-status-warning">في جزء من الملف مش مقروء وهيتجاهل، ومش هيأثر على بياناتك.</p>}
        <div className="backup-actions">
          <button type="button" onClick={() => void apply()} disabled={plan.totalAdded + plan.totalUpdated === 0}>ادمج</button>
          <button type="button" onClick={() => setPlan(null)}>إلغاء</button>
        </div>
      </div>}
      {message && <p role="status">{message}</p>}
    </section>
  )
}
