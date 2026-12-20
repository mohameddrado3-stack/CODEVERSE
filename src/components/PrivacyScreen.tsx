import { useEffect, useState } from 'react'
import { AlertTriangle, LoaderCircle, ShieldCheck, Trash2, X } from 'lucide-react'
import { clearAllLocalData } from '../lib/appStorage'
import { clearAllAssistantData } from '../lib/assistantStore'

// The privacy policy, on one page, inside the app, offline.
//
// It is written in both Arabic and English because it is a policy, not a screen: whoever reads it may
// be a parent or a teacher. The switch is a plain two-button toggle so it works without JavaScript
// language detection and without a network.
//
// Everything here has to stay true to what the app actually does: it stores his work on the phone, it
// sends a message to the assistant only when he sends one, there are no accounts, and deleting the
// app's data removes everything.

type Lang = 'ar' | 'en'

const STORAGE_KEY = 'codeverse-privacy-language-v1'

const readLang = (): Lang => {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'ar'
  } catch {
    return 'ar'
  }
}

const Arabic = () => (
  <>
    <h1>سياسة الخصوصية<span>.</span></h1>
    <p className="privacy-lead">آخر تحديث: ديسمبر 2026. هذه الصفحة مكتوبة داخل التطبيق وتعمل بدون إنترنت.</p>

    <h2>ما يبقى على جهازك</h2>
    <p>كل ما تكتبه يبقى على هذا الموبايل: الدروس اللي خلصتها، إجاباتك، الأخطاء اللي جمعتها، مشاريع المحرر، البطاقات، وملفك الشخصي إن كتبته. لا نرفع أي حاجة منها إلى خادم، ولا توجد نسخة سحابية.</p>

    <h2>ما يرسله المساعد</h2>
    <p>المساعد لا يقرأ شيئًا من تلقاء نفسه. لما تكتب له رسالة وتضغط إرسال، تُرسل نص رسالتك — ومعه، إن كنت في المحرر، الكود أو الخطأ الذي طلبت شرحه — إلى خدمة الذكاء الاصطناعي التي تشغّل الرد. غير ذلك لا يُرسل. لا تُرسل كلمات مرور ولا بيانات شخصية في المحادثة.</p>

    <h2>مدة الاحتفاظ</h2>
    <p>على الجهاز: محفوظ إلى أن تمسحه. عند مزوّد الذكاء الاصطناعي: تُعالج الرسالة لتوليد الرد وفق سياسة المزوّد، والتطبيق لا يحتفظ بنسخة منها على أي خادم يملكه.</p>

    <h2>لا حسابات</h2>
    <p>لا تسجيل دخول، ولا بريد إلكتروني مطلوب، ولا كلمة مرور. الملف الشخصي اختياري ويُحفظ محليًا فقط، ولا يتم التحقق من ملكية البريد.</p>

    <h2>كيف تمسح كل حاجة</h2>
    <p>تقدر تستخدم زر المسح النهائي أسفل السياسة، أو من إعدادات الموبايل: التطبيقات ← CODEVERSE ← التخزين ← مسح البيانات. المسح يحذف تقدمك ومشاريعك وبطاقاتك ومحادثات المساعد المحفوظة على الجهاز.</p>

    <h2>الأذونات</h2>
    <p>التطبيق يطلب الإشعارات فقط لو شغّلت التذكيرات بنفسك. لا يطلب الموقع ولا الكاميرا ولا جهات الاتصال.</p>

    <h2>التواصل</h2>
    <p>لأي سؤال عن الخصوصية، استخدم بيانات التواصل المنشورة مع نسخة التطبيق التي حمّلتها.</p>
  </>
)


const PRIVACY_DELETE_STYLES = `
.privacy-delete-card { display:grid; gap:10px; margin-top:24px; padding:16px; border:1px solid var(--danger); border-radius:16px; background:var(--danger-soft); }
.privacy-delete-card h2 { margin:0; color:var(--text); font-size:var(--fs-md); }
.privacy-delete-card p { margin:0; color:var(--text-muted); font-size:var(--fs-sm); line-height:1.8; }
.privacy-delete-card .privacy-delete-note { color:var(--text-dim); font-size:var(--fs-xs); }
.privacy-delete-trigger { display:inline-flex; align-items:center; justify-content:center; gap:8px; min-height:48px; padding:10px 14px; border:1px solid var(--danger); border-radius:10px; color:var(--danger); background:var(--surface); font-weight:700; }
.privacy-delete-status { margin:0; color:var(--text-muted); font-size:var(--fs-sm); }
.privacy-delete-status.failed { color:var(--danger); }
.privacy-delete-overlay { position:fixed; inset:0; z-index:10000; display:grid; place-items:center; padding:18px; background:rgba(0,0,0,.68); }
.privacy-delete-dialog { display:grid; gap:14px; width:min(100%,460px); max-height:min(85vh,720px); overflow:auto; padding:20px; border:1px solid var(--border-strong); border-radius:18px; background:var(--surface-raised); box-shadow:var(--shadow-lg); }
.privacy-delete-dialog h2 { margin:0; color:var(--text); font-size:var(--fs-lg); }
.privacy-delete-dialog p { margin:0; color:var(--text-muted); font-size:var(--fs-sm); line-height:1.8; }
.privacy-delete-dialog .privacy-delete-warning { color:var(--danger); font-weight:700; }
.privacy-delete-dialog .privacy-delete-actions { display:flex; flex-wrap:wrap; gap:10px; }
.privacy-delete-dialog button { min-height:48px; flex:1 1 130px; padding:10px 12px; border:1px solid var(--border); border-radius:10px; color:var(--text); background:var(--surface); font-weight:700; }
.privacy-delete-dialog button.danger { border-color:var(--danger); color:#fff; background:var(--danger); }
.privacy-delete-dialog button:disabled { opacity:.65; cursor:wait; }
@media(prefers-reduced-motion:reduce) { .privacy-delete-overlay * { animation:none!important; transition:none!important; } }
`

const English = () => (
  <>
    <h1>Privacy policy<span>.</span></h1>
    <p className="privacy-lead">Last updated December 2026. This page is inside the app and works offline.</p>

    <h2>What stays on your device</h2>
    <p>Everything you write stays on this phone: finished lessons, your answers, the mistakes it collects, your editor projects, flashcards, and the profile if you fill it in. None of it is uploaded, and there is no cloud copy.</p>

    <h2>What the assistant sends</h2>
    <p>The assistant reads nothing on its own. When you write a message and press send, the text of that message - plus, if you are in the editor and asked for it, the code or error you want explained - goes to the AI service that produces the reply. Nothing else is sent. Never send passwords or personal data in the chat.</p>

    <h2>How long it is kept</h2>
    <p>On the device: until you delete it. At the AI provider: the message is processed to produce the reply under that provider's policy, and the app keeps no copy of it on any server it owns.</p>

    <h2>No accounts</h2>
    <p>No sign-in, no email required, no password. The profile is optional, stored locally only, and the email address is never verified.</p>

    <h2>How to delete everything</h2>
    <p>Use the final-delete button below, or open your phone settings: Apps, CODEVERSE, Storage, Clear data. This removes your progress, projects, flashcards, and locally stored assistant conversations.</p>

    <h2>Permissions</h2>
    <p>The app asks for notifications only if you turn reminders on yourself. It does not ask for location, camera or contacts.</p>

    <h2>Contact</h2>
    <p>For any privacy question, use the contact details published with the copy of the app you downloaded.</p>
  </>
)

export default function PrivacyScreen() {
  const [lang, setLang] = useState<Lang>(readLang)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteMessage, setDeleteMessage] = useState('')
  const [deleteFailed, setDeleteFailed] = useState(false)

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, lang) } catch { /* the choice lasts this session */ }
  }, [lang])

  const confirmLocalDeletion = async () => {
    if (deleting) return
    setDeleting(true)
    setDeleteMessage('')
    setDeleteFailed(false)
    try {
      await clearAllAssistantData()
      await clearAllLocalData()
      try { window.sessionStorage.clear() } catch { /* no session data to clear */ }
      setConfirmDelete(false)
      setDeleteMessage(lang === 'ar'
        ? 'تم مسح بيانات CODEVERSE المحلية. جاري تحديث التطبيق...'
        : 'CODEVERSE local data has been cleared. Reloading the app...')
      window.setTimeout(() => window.location.reload(), 800)
    } catch {
      setDeleteFailed(true)
      setDeleteMessage(lang === 'ar'
        ? 'لم نقدر نأكد اكتمال المسح. قد يكون جزء من البيانات اتمسح بالفعل. استخدم إعدادات الهاتف لمسح بيانات التطبيق بالكامل.'
        : 'We could not confirm that all data was cleared. Some data may already have been removed. Use your phone settings to clear the app data completely.')
      setDeleting(false)
    }
  }

  return (
    <section className="content-page privacy-page" dir={lang === 'ar' ? 'rtl' : 'ltr'} lang={lang}>
      <style>{PRIVACY_DELETE_STYLES}</style>

      <div className="privacy-head">
        <span className="privacy-badge"><ShieldCheck size={16} /> الخصوصية / Privacy</span>
        <div className="privacy-switch" role="group" aria-label="اللغة / Language">
          <button type="button" className={lang === 'ar' ? 'is-on' : ''} aria-pressed={lang === 'ar'} onClick={() => setLang('ar')}>العربية</button>
          <button type="button" className={lang === 'en' ? 'is-on' : ''} aria-pressed={lang === 'en'} onClick={() => setLang('en')}>English</button>
        </div>
      </div>
      <article className="privacy-body">
        {lang === 'ar' ? <Arabic /> : <English />}
      </article>
      <section className="privacy-delete-card" aria-labelledby="privacy-delete-heading">
        <h2 id="privacy-delete-heading">{lang === 'ar' ? 'مسح كل بياناتك من هذا الجهاز' : 'Delete all your data from this device'}</h2>
        <p>{lang === 'ar'
          ? 'يمسح التقدم والدروس والبطاقات ومشاريع المحرر والملف الشخصي ومحادثات المساعد المحفوظة محليًا.'
          : 'This clears learning progress, flashcards, editor projects, your local profile, and locally saved assistant conversations.'}</p>
        <p className="privacy-delete-note">{lang === 'ar'
          ? 'قبل المسح، احفظ نسخة من صفحة «تقدّمك». ملف النسخة يحفظ التقدم والمشاريع، لكنه لا يتضمن محادثات المساعد.'
          : 'Before deleting, export a backup from Progress. The progress backup includes progress and projects, but not assistant conversations.'}</p>
        <button type="button" className="privacy-delete-trigger" onClick={() => { setConfirmDelete(true); setDeleteMessage('') }} disabled={deleting}>
          <Trash2 size={16}/>{lang === 'ar' ? 'مسح كل البيانات نهائيًا' : 'Permanently delete all data'}
        </button>
        {deleteMessage && <p className={'privacy-delete-status' + (deleteFailed ? ' failed' : '')} role={deleteFailed ? 'alert' : 'status'}>{deleteMessage}</p>}
      </section>
      {confirmDelete && <div className="privacy-delete-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && !deleting) setConfirmDelete(false) }}>
        <section className="privacy-delete-dialog" role="alertdialog" aria-modal="true" aria-labelledby="privacy-delete-dialog-title" aria-describedby="privacy-delete-dialog-description">
          <h2 id="privacy-delete-dialog-title">{lang === 'ar' ? 'تأكيد المسح النهائي؟' : 'Confirm permanent deletion?'}</h2>
          <p id="privacy-delete-dialog-description">{lang === 'ar'
            ? 'سيتم مسح كل بيانات التطبيق المحلية، بما فيها قواعد البيانات المنفصلة ومحادثات المساعد وموافقة استخدامه. لا يمكن التراجع عن العملية.'
            : 'All local app data will be removed, including separate databases, assistant conversations, and assistant consent. This cannot be undone.'}</p>
          <p className="privacy-delete-warning">{lang === 'ar' ? 'المسح نهائي. تأكد أنك حفظت نسخة تقدمك أولًا.' : 'This is permanent. Make sure you have exported your progress backup first.'}</p>
          <div className="privacy-delete-actions">
            <button type="button" onClick={() => setConfirmDelete(false)} disabled={deleting}>{lang === 'ar' ? 'إلغاء' : 'Cancel'}</button>
            <button type="button" className="danger" onClick={() => void confirmLocalDeletion()} disabled={deleting}>
              {deleting ? <><LoaderCircle size={15} className="ai-spin"/>{lang === 'ar' ? 'بيتم المسح...' : 'Deleting...'}</> : <><Trash2 size={15}/>{lang === 'ar' ? 'امسح نهائيًا' : 'Delete permanently'}</>}
            </button>
          </div>
        </section>
      </div>}
    </section>
  )
}
