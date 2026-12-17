#!/usr/bin/env node
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { join } from 'node:path'
import { preview } from 'vite'

import { image, editor, compress } from './images.mjs'
import { qr } from './qr.mjs'
import { file, json } from './data.mjs'
import { pdf } from './pdf.mjs'
import { text, ruler } from './measure.mjs'

const tools = { image, editor, compress, qr, file, json, pdf, text, ruler }
const journeys = { search, previews, favorites, preferences, ...tools }
const results = []
const selected = process.argv.slice(2)
if (!selected.length) selected.push(...Object.keys(journeys))
for (const name of selected) assert(Object.hasOwn(journeys, name), 'Unknown journey: ' + name)

const root = '.verification'
await mkdir(root, { recursive: true })
const evidence = await mkdtemp(join(root, 'anytool-'))
console.log('Evidence:', evidence)
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
let browser
try {
  const url = server.resolvedUrls.local[0]
  const response = await fetch(url)
  assert(response.ok && (await response.text()).includes('AnyTool — Tool Library'), 'Unexpected preview')
  console.log('Doctor:', url, 'serving the local AnyTool build')
  const executablePath = process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)
  browser = await chromium.launch({ executablePath })
  for (const name of selected) {
    await run(name, false)
    if (Object.hasOwn(tools, name)) await run(name, true)
  }

  async function run(name, mobile) {
    const profile = mobile ? 'mobile-dark' : 'desktop'
    const prefix = join(evidence, mobile ? name + '-mobile-dark' : name)
    const context = await browser.newContext({
      permissions: ['clipboard-read', 'clipboard-write'],
      ...(mobile && { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true }),
    })
    const page = await context.newPage()
    const button = label => page.getByRole('button', { name: label, exact: true })
    const cards = page.getByRole('article')
    page.setDefaultTimeout(7000)
    let downloads = 0
    async function save(label) {
      const [download] = await Promise.all([page.waitForEvent('download'), button(label).click()])
      const name = download.suggestedFilename()
      const target = prefix + '-' + ++downloads + '-' + name
      await download.saveAs(target)
      return { bytes: await readFile(target), name }
    }
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await context.tracing.start({ screenshots: true, snapshots: true })
    try {
      await page.goto(url)
      await button('Open Image Converter').waitFor()
      if (mobile) await button('Use dark mode').click()
      await journeys[name]({ page, button, cards, save })
      async function checkLayout() {
        const bounds = await page.getByRole('dialog').evaluate(el => ({
          width: el.clientWidth, content: el.scrollWidth, page: document.documentElement.scrollWidth, viewport: innerWidth,
        }))
        assert(bounds.content <= bounds.width + 1 && bounds.page <= bounds.viewport, JSON.stringify(bounds))
      }
      if (Object.hasOwn(tools, name)) await checkLayout()
      if (mobile) {
        const original = page.viewportSize()
        await page.setViewportSize({ width: 320, height: 640 })
        await checkLayout()
        await page.setViewportSize(original)
      }
      assert.deepEqual(errors, [])
      results.push({ name, profile, downloads, passed: true })
      console.log('Passed:', name, profile)
    } catch (error) {
      results.push({ name, profile, downloads, passed: false, error: error.stack, errors })
      console.error('Failed:', name, profile, error.message, errors)
      process.exitCode = 1
    } finally {
      await page.screenshot({ path: prefix + '.png', fullPage: !Object.hasOwn(tools, name) })
      await writeFile(prefix + '.txt', await page.locator('body').ariaSnapshot())
      await context.tracing.stop({ path: prefix + '.zip' })
      await context.close()
    }
  }
} finally {
  try {
    await writeFile(join(evidence, 'report.json'), JSON.stringify(results, null, 2))
    await browser?.close()
  } finally {
    await server.close()
  }
}

async function search({ page, button, cards }) {
  const query = page.getByRole('searchbox')
  const total = await cards.count()
  await page.keyboard.press('/')
  assert(await query.evaluate(input => input === document.activeElement))
  await query.fill('png')
  await button('Open QR Code Generator').waitFor()
  await button('Images').click()
  await button('Open Image Editor').waitFor()
  assert.equal(await button('Open QR Code Generator').count(), 0)
  await button('Clear search').click()
  await button('Open Image Compressor').waitFor()
  await query.click()
  await query.fill('no-such-tool-zz')
  await page.getByText('No matching tools').waitFor()
  await button('Show all tools').click()
  assert.equal(await cards.count(), total)
  await query.fill('pdf')
  await page.keyboard.press('Escape')
  assert.equal(await query.inputValue(), '')
  await query.fill('png')
}

async function previews({ page, button }) {
  const dialog = page.getByRole('dialog')
  const preview = button('Open QR Code Generator')
  await preview.click()
  await button('Download SVG').waitFor()
  await page.keyboard.press('Escape')
  assert(await preview.evaluate(el => el === document.activeElement))
  await button('Keyboard shortcuts').click()
  await dialog.getByRole('heading', { name: 'Keyboard shortcuts' }).waitFor()
  await button('Close').click()
  await page.keyboard.press('?')
  await dialog.waitFor()
  await page.mouse.click(5, 5)
  await dialog.waitFor({ state: 'hidden' })
  await preview.click()
}

async function favorites({ page, button, cards }) {
  const star = button('Favorite Image Converter')
  const preview = button('Open Image Converter')
  await star.click()
  await page.reload()
  assert.equal(await star.getAttribute('aria-pressed'), 'true')
  await button('Favorites').click()
  assert.equal(await cards.count(), 1)
  await preview.click()
  await button('Remove from favorites').click()
  await button('Close').click()
  await page.getByText('No favorites yet').waitFor()
  await button('Show all tools').click()
  await preview.click()
  await button('Add to favorites').click()
  await button('Close').click()
  assert.equal(await star.getAttribute('aria-pressed'), 'true')
  await star.click()
  await page.reload()
  assert.equal(await star.getAttribute('aria-pressed'), 'false')
  await button('Favorites').click()
  await page.getByText('No favorites yet').waitFor()
}

async function preferences({ page, button, cards }) {
  const color = () => page.locator('html').evaluate(el => getComputedStyle(el).backgroundColor)
  const width = async () => (await cards.first().boundingBox()).width
  const initial = await color()
  const grid = await width()
  await button('List view').click()
  await button('Use dark mode').click()
  await page.reload()
  await button('Use light mode').waitFor()
  assert.notEqual(await color(), initial)
  assert(await width() > grid)
  await button('Use light mode').click()
  await button('Grid view').click()
  assert.equal(await color(), initial)
  assert.equal(await width(), grid)
  await page.setViewportSize({ width: 390, height: 844 })
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
}
