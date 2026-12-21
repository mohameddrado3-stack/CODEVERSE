import { useEffect, useState } from 'react'
import { ShieldCheck } from 'lucide-react'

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
    <p>بياناتك بتتخزن داخل التطبيق على الموبايل. لكن النسخة الحالية من أندرويد مفعّل فيها النسخ الاحتياطي للنظام، وبيانات WebView المحلية وIndexedDB داخلة ضمن قواعد النسخ؛ لذلك ممكن بيانات التقدم والمشاريع ومحادثات المساعد تنتقل لنسخة أندرويد الاحتياطية أو لجهاز جديد حسب إعدادات حسابك والجهاز. قرار استمرار النسخ الاحتياطي أو إيقافه لسه محتاج اعتماد قبل النشر.</p>

    <h2>ما يرسله المساعد</h2>
    <p>المساعد لا يقرأ شيئًا من تلقاء نفسه. لما تبعت رسالة أو تطلب اختبارًا أو تصحيحًا، بيتبعت المحتوى اللي طلبت استخدامه لخدمة الذكاء الاصطناعي. ومع الطلب بيتبعت معرّف عشوائي خاص بتثبيت التطبيق لتطبيق حدود الاستخدام لكل جهاز؛ مش مستخرج من بيانات جهازك ولا بيكشف اسمك أو بريدك. لا تُرسل كلمات مرور أو بيانات شخصية في المحادثة.</p>

    <h2>مدة الاحتفاظ</h2>
    <p>على الجهاز: محفوظ إلى أن تمسحه. عند مزوّد الذكاء الاصطناعي: تُعالج الرسالة لتوليد الرد وفق سياسة المزوّد، والتطبيق لا يحتفظ بنسخة منها على أي خادم يملكه.</p>

    <h2>لا حسابات</h2>
    <p>لا تسجيل دخول، ولا بريد إلكتروني مطلوب، ولا كلمة مرور. الملف الشخصي اختياري ويُحفظ محليًا فقط، ولا يتم التحقق من ملكية البريد.</p>

    <h2>كيف تمسح كل حاجة</h2>
    <p>من إعدادات الموبايل: التطبيقات ← CODEVERSE ← التخزين ← مسح البيانات. أو احذف التطبيق. الاثنان يمسحان كل ما حفظه التطبيق على الجهاز نهائيًا، ولا يبقى شيء يمكن استرجاعه.</p>

    <h2>الأذونات</h2>
    <p>التطبيق يطلب الإشعارات فقط لو شغّلت التذكيرات بنفسك. لا يطلب الموقع ولا الكاميرا ولا جهات الاتصال.</p>

    <h2>التواصل</h2>
    <p>لأي سؤال عن الخصوصية، استخدم بيانات التواصل المنشورة مع نسخة التطبيق التي حمّلتها.</p>
  </>
)

const English = () => (
  <>
    <h1>Privacy policy<span>.</span></h1>
    <p className="privacy-lead">Last updated December 2026. This page is inside the app and works offline.</p>

    <h2>What stays on your device</h2>
    <p>Your data is stored in the app on this phone. However, Android system backup is currently enabled, and the app's WebView Local Storage and IndexedDB are included in its backup rules. Progress, projects, and assistant conversations may therefore be included in Android cloud backup or device transfer, depending on your device and account settings. Whether to keep or disable this backup still needs approval before release.</p>

    <h2>What the assistant sends</h2>
    <p>The assistant reads nothing on its own. When you send a message, request a quiz, or submit work for grading, the content needed for that request goes to the AI service. A random app-install identifier is also sent to enforce per-device usage limits; it is not derived from device details and does not reveal your name or email. Never send passwords or personal data in the chat.</p>

    <h2>How long it is kept</h2>
    <p>On the device: until you delete it. At the AI provider: the message is processed to produce the reply under that provider's policy, and the app keeps no copy of it on any server it owns.</p>

    <h2>No accounts</h2>
    <p>No sign-in, no email required, no password. The profile is optional, stored locally only, and the email address is never verified.</p>

    <h2>How to delete everything</h2>
    <p>From the phone's settings: Apps, then CODEVERSE, then Storage, then Clear data. Or uninstall the app. Either one erases everything it stored on the device, and nothing is recoverable.</p>

    <h2>Permissions</h2>
    <p>The app asks for notifications only if you turn reminders on yourself. It does not ask for location, camera or contacts.</p>

    <h2>Contact</h2>
    <p>For any privacy question, use the contact details published with the copy of the app you downloaded.</p>
  </>
)

export default function PrivacyScreen() {
  const [lang, setLang] = useState<Lang>(readLang)

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, lang) } catch { /* the choice lasts this session */ }
  }, [lang])

  return (
    <section className="content-page privacy-page" dir={lang === 'ar' ? 'rtl' : 'ltr'} lang={lang}>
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
    </section>
  )
}
