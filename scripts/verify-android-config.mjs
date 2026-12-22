import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const read = path => readFileSync(join(process.cwd(), path), 'utf8')
const failures = []
const check = (condition, message) => { if (!condition) failures.push(message) }

const manifest = read('android/app/src/main/AndroidManifest.xml')
const network = read('android/app/src/main/res/xml/network_security_config.xml')
const legacyBackup = read('android/app/src/main/res/xml/backup_rules.xml')
const modernBackup = read('android/app/src/main/res/xml/data_extraction_rules.xml')
const gradle = read('android/app/build.gradle')
const proguard = read('android/app/proguard-rules.pro')
const icon = read('android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml')
const activity = read('android/app/src/main/java/com/codeverse/app/MainActivity.java')
const entry = read('src/main.tsx')
const vite = read('vite.config.ts')
const buildNumber = read('android-ci/pin-android-build.py')

check(/android:usesCleartextTraffic="false"/.test(manifest), 'Android manifest must deny cleartext traffic.')
check(/android:networkSecurityConfig="@xml\/network_security_config"/.test(manifest), 'Manifest must use the reviewed network security config.')
check(/<base-config cleartextTrafficPermitted="false">/.test(network), 'Network security base config must deny cleartext.')
check(/<domain>codeverse-ai-proxy\.mohameddrado3\.workers\.dev<\/domain>/.test(network), 'The exact assistant Worker domain must be declared.')
check(!/<domain[^>]*>workers\.dev<\/domain>/i.test(network), 'Do not add the entire workers.dev namespace to the network security config.')
check(!/<domain[^>]*includeSubdomains="true"[^>]*>workers\.dev<\/domain>/i.test(network), 'The worker host must not be widened to all workers.dev subdomains.')

check(/android:allowBackup="true"/.test(manifest), 'Android backup policy must be explicit in the manifest.')
check(/android:fullBackupContent="@xml\/backup_rules"/.test(manifest), 'Legacy Android backup rules must be attached.')
check(/android:dataExtractionRules="@xml\/data_extraction_rules"/.test(manifest), 'Android 12+ data extraction rules must be attached.')
check(/app_webview\/IndexedDB\//.test(legacyBackup) && /app_webview\/IndexedDB\//.test(modernBackup), 'The current backup rules must explicitly document WebView IndexedDB inclusion.')
check(/codeverse-assistant/.test(docContentPlaceholder()), 'Replace the backup documentation assertion with the verified current backup behaviour.')

check(/minifyEnabled\s+true/.test(gradle), 'Release build must keep R8 minification enabled.')
check(/shrinkResources\s+true/.test(gradle), 'Release build must keep resource shrinking enabled.')
check(/signingConfigs\.release/.test(gradle), 'Release build must use the release signing configuration.')
check(/ANDROID_STORE_PASS/.test(gradle) && /ANDROID_KEY_ALIAS/.test(gradle) && /ANDROID_KEY_PASS/.test(gradle), 'Release signing credentials must come from environment variables.')
check(/com\.getcapacitor\.\*\*/.test(proguard) && /JavascriptInterface/.test(proguard), 'R8 rules must keep the Capacitor bridge.')
check(/<monochrome android:drawable="@drawable\/ic_launcher_monochrome"/.test(icon), 'Adaptive launcher icon must include the Android 13+ monochrome layer.')
const mainActivity = manifest.match(/<activity\\b[\\s\\S]*?<\\/activity>/)
check(Boolean(mainActivity), 'Manifest must define the launcher activity.')
if (mainActivity) {
  const launcherFilters = [...mainActivity[0].matchAll(/<intent-filter>/g)].length
  check(launcherFilters === 1, 'MainActivity must expose one launcher intent-filter only.')
  check(/android.intent.action.MAIN/.test(mainActivity[0]) && /android.intent.category.LAUNCHER/.test(mainActivity[0]), 'MainActivity intent-filter must be MAIN/LAUNCHER.')
  check(!/android.intent.action.VIEW|android.intent.action.SEND|android.intent.action.SENDTO/.test(mainActivity[0]), 'MainActivity must not expose extra VIEW/SHARE intent filters.')
}
check(/registerPlugin\(FontScalePlugin\.class\)/.test(activity), 'The custom font-scale plugin must remain registered.')

check(/if \(import\.meta\.env\.PROD && !isNative\(\)/.test(entry), 'Service Worker must not register in the native Capacitor app.')
check(/connect-src[^"]*https:\/\/codeverse-ai-proxy\.mohameddrado3\.workers\.dev/.test(vite), 'Production CSP must keep the assistant Worker as its explicit connect endpoint.')
check(/versionCode/.test(buildNumber) && /versionName/.test(buildNumber) && /RUN_NUMBER/.test(buildNumber), 'Android versionCode and versionName must be generated from the CI run number.')

function docContentPlaceholder() {
  return read('docs/release-hardening.md')
}

if (failures.length) {
  for (const failure of failures) console.error('ANDROID CONFIG ERROR: ' + failure)
  process.exitCode = 1
} else {
  console.log('Android release configuration verified: cleartext denied, exact Worker host, explicit backup disclosure, R8/signing, adaptive icon, native service-worker guard, CSP and CI versioning.')
}
