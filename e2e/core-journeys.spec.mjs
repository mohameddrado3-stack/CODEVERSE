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
