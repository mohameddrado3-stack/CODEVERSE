import { test, expect } from '@playwright/test'

const openMainSection = async (page, label) => {
  await page.getByRole('navigation', { name: 'التنقل الرئيسي' })
    .getByRole('button', { name: label, exact: true })
    .click()
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /CODEVERSE/ }).first()).toBeVisible()
})

test('home keeps the Arabic RTL shell and theme preference', async ({ page }) => {
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page.getByRole('navigation', { name: 'التنقل الرئيسي' })).toBeVisible()

  await page.getByRole('button', { name: 'تفعيل الوضع الفاتح' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect.poll(() => page.evaluate(() => localStorage.getItem('codeverse-theme-v1'))).toBe('light')

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
})

test('a learner can complete an HTML lesson and keep progress after reload', async ({ page }) => {
  await openMainSection(page, 'أكاديمية البرمجة')
  await expect(page.getByRole('heading', { name: 'أكاديمية البرمجة.' })).toBeVisible()

  await page.getByRole('searchbox', { name: 'ابحث عن لغة أو مجال' }).fill('HTML')
  const htmlPath = page.locator('.path-card').filter({ hasText: 'HTML' })
  await expect(htmlPath).toBeVisible()
  await htmlPath.click()
  await expect(page.getByRole('heading', { name: 'HTML', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'ابدأ الدرس' }).first().click()

  await expect(page.getByRole('heading', { name: 'هيكل مستند HTML الصحيح' })).toBeVisible()
  await page.getByRole('button', { name: 'داخل body', exact: true }).click()
  await page.getByRole('button', { name: 'تسجيل الدرس كمكتمل' }).click()

  const completedLesson = page.locator('.available-lesson').filter({ hasText: 'هيكل مستند HTML الصحيح' })
  await expect(completedLesson.getByText('مكتمل', { exact: true })).toBeVisible()

  await page.reload()
  await openMainSection(page, 'أكاديمية البرمجة')
  await page.getByRole('searchbox', { name: 'ابحث عن لغة أو مجال' }).fill('HTML')
  await page.locator('.path-card').filter({ hasText: 'HTML' }).click()
  await expect(page.locator('.available-lesson').filter({ hasText: 'هيكل مستند HTML الصحيح' })
    .getByText('مكتمل', { exact: true })).toBeVisible()
})

test('the challenge view advances after an answer is selected', async ({ page }) => {
  await openMainSection(page, 'التحديات والمسابقات')
  await expect(page.getByRole('heading', { name: 'الاختبارات والتحديات.' })).toBeVisible()
  const firstQuestion = page.locator('.quiz-panel h2')
  await expect(firstQuestion).toBeVisible()
  await expect(page.locator('.quiz-top')).toContainText('السؤال 1 من')

  await page.locator('.answer-list .answer-option').first().click()
  await expect(page.locator('.answer-feedback')).toBeVisible()
  await page.getByRole('button', { name: 'السؤال التالي' }).click()
  await expect(page.locator('.quiz-top')).toContainText('السؤال 2 من')
})

test('the HTML project template renders inside the isolated preview frame', async ({ page }) => {
  await openMainSection(page, 'المحرر الرئيسي')
  await expect(page.getByRole('heading', { name: 'المحرر الرئيسي.' })).toBeVisible()
  await page.getByRole('button', { name: 'إنشاء مشروع' }).click()

  await page.getByLabel('اسم المشروع').fill('اختبار المعاينة')
  await page.getByLabel('ابدأ من قالب').selectOption('')
  await page.getByLabel('لغة المشروع').selectOption({ label: 'HTML' })
  await page.getByRole('button', { name: 'إنشاء المشروع' }).click()

  await page.getByRole('button', { name: 'تشغيل / معاينة' }).click()
  const preview = page.frameLocator('iframe[title="معاينة المشروع داخل بيئة معزولة"]')
  await expect(preview.getByRole('heading', { name: 'مرحباً من CODEVERSE' })).toBeVisible()
})

test('progress backup imports without replacing local data and exports a round-trip file', async ({ page }) => {
  const backup = {
    app: 'CODEVERSE',
    kind: 'progress-backup',
    schema: 1,
    exportedAt: '2026-12-21T12:00:00.000Z',
    entries: {
      'codeverse-learning-progress-v1': JSON.stringify(['html-01']),
      'codeverse-activity-days-v1': JSON.stringify(['2026-12-20']),
    },
  }

  await page.locator('.backup-panel').scrollIntoViewIfNeeded()
  await page.getByRole('button', { name: 'استيراد نسخة' }).click()
  await page.locator('.backup-panel input[type="file"]').setInputFiles({
    name: 'codeverse-progress-test.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(backup)),
  })
  await expect(page.getByRole('dialog', { name: 'معاينة الدمج' })).toBeVisible()
  await expect(page.getByText(/هيتضاف 2 عنصر جديد/)).toBeVisible()
  await page.getByRole('button', { name: 'ادمج', exact: true }).click()
  await expect(page.getByRole('status').filter({ hasText: 'تم دمج النسخة مع تقدمك' })).toBeVisible()

  await expect.poll(async () => page.evaluate(() => new Promise(resolve => {
    const request = indexedDB.open('codeverse-app')
    request.onerror = () => resolve(null)
    request.onsuccess = () => {
      const database = request.result
      const read = database.transaction('kv', 'readonly').objectStore('kv').get('codeverse-learning-progress-v1')
      read.onerror = () => { database.close(); resolve(null) }
      read.onsuccess = () => { const value = read.result?.value ?? null; database.close(); resolve(value) }
    }
  }))).toBe('["html-01"]')

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'حفظ نسخة', exact: true }).click()
  const download = await downloadPromise
  const path = await download.path()
  expect(path).toBeTruthy()
  const exported = JSON.parse(await (await import('node:fs/promises')).readFile(path, 'utf8'))
  expect(exported.app).toBe('CODEVERSE')
  expect(exported.kind).toBe('progress-backup')
  expect(JSON.parse(exported.entries['codeverse-learning-progress-v1'])).toEqual(['html-01'])
  expect(JSON.parse(exported.entries['codeverse-activity-days-v1'])).toEqual(['2026-12-20'])
})

test('the multi-file page project runs its CSS and JavaScript inside the sandbox', async ({ page }) => {
  await openMainSection(page, 'المحرر الرئيسي')
  await page.getByLabel('مشروع جديد').click()
  await page.getByLabel('اسم المشروع').fill('اختبار الملفات الثلاثة')
  await page.getByLabel('ابدأ من قالب').selectOption('page')
  await page.getByRole('button', { name: 'إنشاء المشروع' }).click()

  await page.getByRole('button', { name: 'تشغيل / معاينة' }).click()
  const preview = page.frameLocator('iframe[title="معاينة المشروع داخل بيئة معزولة"]')
  await expect(preview.getByRole('heading', { name: 'مرحبا من CODEVERSE' })).toBeVisible()
  await expect(preview.locator('.card')).toHaveCSS('background-color', 'rgb(20, 40, 58)')

  await preview.getByRole('button', { name: 'اضغطني' }).click()
  await expect(preview.locator('#result')).toHaveText('ضغطت 1 مرة')
})

test('Python runs locally inside its Web Worker and returns stdout', async ({ page }) => {
  test.setTimeout(120_000)
  await openMainSection(page, 'المحرر الرئيسي')
  await page.getByLabel('مشروع جديد').click()
  await page.getByLabel('اسم المشروع').fill('اختبار Python المحلي')
  await page.getByLabel('ابدأ من قالب').selectOption('')
  await page.getByLabel('لغة المشروع').selectOption('Python')
  await page.getByRole('button', { name: 'إنشاء المشروع' }).click()

  await expect(page.getByText('main.py', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'تشغيل / معاينة' }).click()
  await expect(page.locator('.studio-console')).toContainText('Hello, CODEVERSE!', { timeout: 100_000 })
  await expect(page.locator('.studio-console')).toContainText('STDOUT')
})
