import puppeteer from 'puppeteer-core'

const url = process.argv[2] ?? 'http://localhost:4173/'
const chrome = process.env.CHROME_PATH || '/usr/bin/google-chrome'
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

const assert = (condition, message) => {
  if (!condition) throw new Error(message)
}

const openBaccalaureateBook = async page => {
  await page.waitForSelector('.tab-bar button', { timeout: 15000 })
  const opened = await page.evaluate(() => {
    const item = [...document.querySelectorAll('.tab-bar button')]
      .find(button => (button.textContent || '').includes('البكالوريا'))
    if (!item) return false
    item.click()
    return true
  })
  assert(opened, 'The mobile Baccalaureate tab is missing.')
  await page.waitForSelector('.bac-tabs [role="tab"]', { timeout: 15000 })

  const openedBook = await page.evaluate(() => {
    const item = [...document.querySelectorAll('.bac-tabs [role="tab"]')]
      .find(button => (button.textContent || '').includes('كتاب الوزارة داخل التطبيق'))
    if (!item) return false
    item.click()
    return true
  })
  assert(openedBook, 'The in-app ministry book tab is missing.')
  await page.waitForSelector('.local-book-viewer .book-page-canvas img', { timeout: 15000 })
  await page.waitForFunction(() => {
    const image = document.querySelector('.local-book-viewer .book-page-canvas img')
    const status = document.querySelector('.local-book-viewer .book-local-status')
    return Boolean(image && image.complete && image.naturalWidth > 0 && status?.textContent?.includes('الكتاب جاهز'))
  }, { timeout: 20000 })
}

const readPageNumber = page => page.$eval(
  '.local-book-viewer input[aria-label="رقم الصفحة"]',
  input => Number(input.value),
)

const waitForLoadedPage = async (page, number) => {
  await page.waitForFunction(expected => {
    const image = document.querySelector('.local-book-viewer .book-page-canvas img')
    const field = document.querySelector('.local-book-viewer input[aria-label="رقم الصفحة"]')
    return Boolean(
      image &&
      image.complete &&
      image.naturalWidth > 0 &&
      image.getAttribute('src')?.endsWith('p-' + String(expected).padStart(2, '0') + '.webp') &&
      field?.value === String(expected)
    )
  }, { timeout: 20000 }, number)
}

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
try {
  const page = await browser.newPage()
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
  const pageErrors = []
  page.on('pageerror', error => pageErrors.push(error.message))

  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 })
  await openBaccalaureateBook(page)

  const totalLabel = await page.$eval('.book-toolbar-pager label', element => element.textContent || '')
  assert(totalLabel.includes('95'), 'The book page count is not 95.')
  assert(await readPageNumber(page) === 5, 'A fresh book reader should open on page 5.')

  const firstText = await page.$eval('.book-page-text p', element => element.textContent || '')
  assert(firstText.includes('الدرس 1-1'), 'The initial page text was not loaded.')

  await page.click('button[aria-label="الصفحة التالية"]')
  await waitForLoadedPage(page, 6)
  const pageSixText = await page.$eval('.book-page-text p', element => element.textContent || '')
  assert(pageSixText.includes('أثناء اليوم'), 'Page 6 image loaded, but its matching searchable text did not.')

  await page.click('button[aria-label="الصفحة السابقة"]')
  await waitForLoadedPage(page, 5)

  await page.click('button[aria-label="ابحث في الكتاب"]')
  await page.waitForSelector('.book-search-row input[aria-label="ابحث في نص الكتاب"]', { timeout: 5000 })
  await page.type('.book-search-row input[aria-label="ابحث في نص الكتاب"]', 'أثناء اليوم يمكن أن يقرأ الطالب')
  await page.click('.book-search-row button[type="submit"]')
  await waitForLoadedPage(page, 6)

  await page.click('button[aria-label="علامة على هذه الصفحة"]')
  await page.waitForFunction(() =>
    document.querySelector('.local-book-viewer .book-local-status')?.textContent?.includes('تم حفظ علامة على الصفحة 6.'),
    { timeout: 10000 },
  )
  const savedBookmark = await page.$('button[aria-label="إزالة العلامة"]')
  assert(Boolean(savedBookmark), 'The page bookmark was not saved.')

  // Wait for the reader's save confirmation before simulating a WebView/process
  // restart. IndexedDB writes are asynchronous; reloading before the transaction
  // commits would interrupt a real write rather than test persistence.
  await page.reload({ waitUntil: 'networkidle2', timeout: 60000 })
  await openBaccalaureateBook(page)
  await waitForLoadedPage(page, 6)
  assert(Boolean(await page.$('button[aria-label="إزالة العلامة"]')), 'The saved bookmark did not survive a reload.')

  assert(pageErrors.length === 0, 'The book reader raised browser errors: ' + pageErrors.join(' | '))
  console.log('book reader smoke: PASS — 95-page index, WebP load, next/previous, Arabic text search, bookmark persistence, reload restore.')
} finally {
  await browser.close()
}
