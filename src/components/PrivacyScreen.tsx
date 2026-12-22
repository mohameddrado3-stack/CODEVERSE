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
    <p>بيانات التقدم ومشاريعك وملفك الشخصي محفوظة محليًا على الجهاز، والتطبيق لا يرفعها إلى خادمه. لكن نسخة Android الاحتياطية ونقل البيانات بين الأجهزة قد تشمل بيانات WebView المحلية، بما فيها محادثات المساعد الموجودة في IndexedDB، حسب إعدادات النسخ الاحتياطي في النظام.</p>
    <p>رسائل المساعد التي ترسلها تُعالج لدى مزوّد الذكاء الاصطناعي لتوليد الرد. لا تعتبر المحادثة مساحة مناسبة لكلمات المرور أو البيانات الشخصية.</p>

    <h2>ما يرسله المساعد</h2>
    <p>المساعد لا يقرأ شيئًا من تلقاء نفسه. لما تكتب له رسالة وتضغط إرسال، تُرسل نص رسالتك — ومعه، إن كنت في المحرر، الكود أو الخطأ الذي طلبت شرحه — إلى خدمة الذكاء الاصطناعي التي تشغّل الرد. غير ذلك لا يُرسل. لا تُرسل كلمات مرور ولا بيانات شخصية في المحادثة.</p>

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
    <p>Your learning progress, projects and optional profile are stored locally; the app does not upload them to its own server. However, Android device backup and device transfer may include the WebView local data, including assistant conversations stored in IndexedDB, depending on the system backup settings.</p>
    <p>Assistant messages you send are processed by the AI provider to generate a reply. Do not use the assistant as a place to store passwords or personal data.</p>

    <h2>What the assistant sends</h2>
    <p>The assistant reads nothing on its own. When you write a message and press send, the text of that message - plus, if you are in the editor and asked for it, the code or error you want explained - goes to the AI service that produces the reply. Nothing else is sent. Never send passwords or personal data in the chat.</p>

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
