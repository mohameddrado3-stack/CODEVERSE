import { AlertTriangle, ExternalLink } from 'lucide-react'
import { MINIMUM_CHROME_MAJOR, WEBVIEW_UPDATE_URL, parseChromeMajor } from '../lib/webview-check'

// Shown instead of the app when the phone's Android System WebView is older than the stylesheet
// needs. A sentence and a way to fix it beats a screen that half-renders.
export default function UnsupportedWebView({ userAgent }: { userAgent: string }) {
  const major = parseChromeMajor(userAgent)
  return (
    <div className="app-shell unsupported-webview" dir="rtl">
      <section className="content-page" aria-labelledby="webview-title">
        <div className="page-heading">
          <span className="section-kicker">CODEVERSE</span>
          <h1 id="webview-title">متصفح النظام على موبايلك قديم<span>.</span></h1>
          <p>
            التطبيق بيستخدم مكوّن اسمه Android System WebView، وهو اللي بيرسم الشاشات جوّه التطبيق.
            النسخة اللي على موبايلك{typeof major === 'number' ? ` (إصدار ${major})` : ''} أقدم من اللي التطبيق محتاجه
            (إصدار {MINIMUM_CHROME_MAJOR} أو أحدث)، فالشاشات ممكن تطلع مش مظبوطة.
          </p>
        </div>
        <div className="ai-safety-note" role="alert">
          <AlertTriangle size={18} aria-hidden="true" />
          <div>
            <strong>إزاي تظبطها</strong>
            <p>
              افتح متجر Play، دوّر على «Android System WebView» و«Chrome»، وحدّث الاتنين، وبعدين افتح التطبيق تاني.
              لو التحديث مش متاح، حدّث أندرويد نفسه من إعدادات الموبايل.
            </p>
          </div>
        </div>
        <p>
          <a className="primary-button" href={WEBVIEW_UPDATE_URL} target="_blank" rel="noreferrer noopener">
            <ExternalLink size={16} aria-hidden="true" /> افتح صفحة التحديث
          </a>
        </p>
        <p className="muted">تقدمك وملاحظاتك محفوظة على الجهاز، ومش هتتأثر بأي حاجة هنا.</p>
      </section>
    </div>
  )
}
