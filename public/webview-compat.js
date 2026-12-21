(function () {
  // Intentionally ES5: this runs before the module entry and must work in older Android
  // System WebViews that cannot parse the modern application bundle.
  var ua = (window.navigator && window.navigator.userAgent) || '';
  var match = /(?:Chrome|Chromium)\/(\d+)/.exec(ua);
  if (!match) return;

  var major = parseInt(match[1], 10);
  var meta = document.querySelector('meta[name="codeverse-min-webview"]');
  var minimum = meta ? parseInt(meta.getAttribute('content'), 10) : 111;
  if (!major || !minimum || major >= minimum) return;

  var root = document.getElementById('root');
  if (!root) return;

  document.documentElement.setAttribute('data-codeverse-webview', 'unsupported');
  root.innerHTML =
    '<main class="webview-compat" dir="rtl">' +
      '<section class="webview-compat-card" role="alert">' +
        '<div class="boot-mark"><span></span>CODEVERSE</div>' +
        '<h1>متصفح النظام على موبايلك قديم.</h1>' +
        '<p>التطبيق بيستخدم Android System WebView علشان يرسم الشاشات.</p>' +
        '<p>النسخة الموجودة عندك <span class="webview-compat-version">Chrome ' + major +
        '</span>، والمطلوب إصدار ' + minimum + ' أو أحدث.</p>' +
        '<p>حدّث Android System WebView وChrome من متجر Play، وبعدها افتح التطبيق تاني. ' +
        'تقدمك المحفوظ على الجهاز مش هيتأثر.</p>' +
        '<a href="https://play.google.com/store/apps/details?id=com.google.android.webview" target="_blank" rel="noopener">افتح صفحة تحديث WebView</a>' +
      '</section>' +
    '</main>';
}());
