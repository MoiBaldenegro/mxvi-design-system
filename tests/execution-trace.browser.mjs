import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { domain, html, jobs, origin } from './execution-trace-example.mjs'

const stylesheet = fileURLToPath(new URL('../docs/public/mxvi/mxvi.css', import.meta.url))
const seconds = ms => `${(ms / 1000).toFixed(3)} s`

test('la traza de CI conserva su escala, texto y navegación en Chromium', { timeout: 30_000 }, async t => {
  const browser = await chromium.launch({ timeout: 10_000 })
  try {
    for (const width of [1440, 390, 320]) {
      await t.test(`${width} px`, async () => {
        const page = await browser.newPage({ viewport: { width, height: 800 } })
        try {
          page.setDefaultTimeout(3000)
          await page.route('http://trace.test/', route => route.fulfill({
            contentType: 'text/html; charset=utf-8',
            body: `<!doctype html><html lang="es"><meta charset="utf-8">
              <meta name="viewport" content="width=device-width, initial-scale=1">
              <link rel="stylesheet" href="/mxvi.css">
              <style>html { scrollbar-gutter: auto } body { padding: 32px 24px }</style>
              <body>${html}</body></html>`,
          }))
          await page.route('http://trace.test/mxvi.css', route => route.fulfill({ path: stylesheet }))
          await page.route('http://trace.test/fonts/*.woff2', route => {
            const font = new URL(route.request().url()).pathname.split('/').at(-1)
            const path = fileURLToPath(new URL(`../docs/public/mxvi/fonts/${font}`, import.meta.url))
            return route.fulfill({ path })
          })
          await page.goto('http://trace.test/')
          await page.evaluate(() => document.fonts.ready)

          const summaries = page.locator('.mx-execution-trace summary')
          assert.equal(await summaries.count(), jobs.length)
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
          const axis = page.locator('.mx-execution-trace__scale')
          assert.deepEqual(await axis.locator('span').allInnerTexts(), ['0 s', seconds(domain / 2), seconds(domain)])
          const scale = await axis.boundingBox()
          const bars = await page.locator('.mx-execution-trace__track').evaluateAll(tracks => tracks.map(track => {
            const bar = getComputedStyle(track, '::after')
            const { x, width } = track.getBoundingClientRect()
            return {
              x, width, innerWidth: track.clientWidth,
              start: parseFloat(bar.insetInlineStart),
              length: parseFloat(bar.inlineSize),
            }
          }))

          for (const [index, job] of jobs.entries()) {
            const bar = bars[index]
            const at = timestamp => bar.innerWidth * (timestamp - origin) / domain
            assert.ok(Math.abs(bar.start - at(job.start)) < 0.5, `${job.name}: inicio`)
            assert.ok(Math.abs(bar.start + bar.length - at(job.end)) < 0.5, `${job.name}: fin`)
            assert.ok(bar.length > 0, `${job.name}: barra visible`)
            assert.ok(Math.abs(bar.x - scale.x) < 0.1, `${job.name}: origen compartido`)
            assert.ok(Math.abs(bar.width - scale.width) < 0.1, `${job.name}: ancho compartido`)

            const summary = summaries.nth(index)
            const label = summary.locator('.mx-execution-trace__label')
            const duration = summary.locator('.mx-execution-trace__duration')
            assert.equal(await label.innerText(), job.name)
            assert.equal(await duration.innerText(), seconds(job.end - job.start))
            for (const text of [label, duration]) {
              assert.ok(await text.evaluate(element => {
                const bounds = element.getBoundingClientRect()
                const range = document.createRange()
                range.selectNodeContents(element)
                const lines = [...range.getClientRects()]
                return lines.length > 0 && lines.every(line =>
                  line.left >= bounds.left - 1 && line.right <= bounds.right + 1 &&
                  line.top >= bounds.top - 1 && line.bottom <= bounds.bottom + 1,
                )
              }), `${job.name}: texto completo dentro de la fila`)
            }
            assert.ok((await summary.boundingBox()).height >= 44)
            if (width <= 600) assert.ok((await label.boundingBox()).y < (await summary.locator('.mx-execution-trace__track').boundingBox()).y)

            await page.keyboard.press('Tab')
            assert.ok(await summary.evaluate(element => element.matches(':focus-visible') &&
              getComputedStyle(element).outlineStyle === 'solid' && getComputedStyle(element).outlineWidth === '2px'))
            await page.keyboard.press(index % 2 ? 'Space' : 'Enter')
            assert.ok(await summary.evaluate(element => element === document.activeElement))
            assert.equal(await page.locator('details[open]').count(), 1)
            const detail = page.locator('details[open] dl')
            assert.ok(await detail.isVisible())
            assert.deepEqual(await detail.locator('dd').allInnerTexts(), [
              `De ${seconds(job.start - origin)} a ${seconds(job.end - origin)}`,
              job.status === 'success' ? 'Completado' : 'Fallido',
            ])
          }
          await page.keyboard.press('Space')
          assert.equal(await page.locator('details[open]').count(), 0)
          await page.keyboard.press('Shift+Tab')
          assert.ok(await summaries.nth(jobs.length - 2).evaluate(element => element === document.activeElement))
        } finally {
          await page.close()
        }
      })
    }
  } finally {
    await browser.close()
  }
})
