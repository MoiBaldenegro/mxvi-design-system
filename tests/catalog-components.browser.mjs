import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import ts from 'typescript'

const base = '/mxvi-design-system/'
const origin = 'http://catalog.test'
const source = await readFile(new URL('../docs/.vitepress/mx-preview.ts', import.meta.url), 'utf8')
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
})
const { transformPreviews } = await import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'))

function servePublishedFiles(page, pattern) {
  return page.route(origin + base + pattern, route => {
    const asset = new URL(route.request().url()).pathname.slice(base.length)
    return route.fulfill({ path: fileURLToPath(new URL('../docs/public/' + asset, import.meta.url)) })
  })
}

async function checkCatalog(t, name, check) {
  const markdown = await readFile(new URL(`../docs/catalog/${name}.md`, import.meta.url), 'utf8')
  const preview = Buffer.from(transformPreviews(markdown, base).match(/<MxPreview code="([^"]+)"/)[1], 'base64').toString()
  const browser = await chromium.launch({ timeout: 10_000 })
  try {
    for (const [width, javaScriptEnabled] of [[920, true], [320, true], [320, false]]) {
      await t.test(`${width}px, JavaScript ${javaScriptEnabled}`, async () => {
        const page = await browser.newPage({
          viewport: { width, height: 800 }, javaScriptEnabled, reducedMotion: 'reduce',
          hasTouch: width === 320,
        })
        try {
          page.setDefaultTimeout(3000)
          await page.route(origin + '/', route => route.fulfill({
            contentType: 'text/html; charset=utf-8',
            body: `<!doctype html><html lang="es"><meta charset="utf-8">
              <meta name="viewport" content="width=device-width,initial-scale=1">
              <link rel="stylesheet" href="${base}mxvi/mxvi.css">
              <body>${preview}<script src="${base}mxvi/mxvi.js"></script></body></html>`,
          }))
          await servePublishedFiles(page, 'mxvi/**')
          await page.goto(origin + '/')
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
          await check(page, width, javaScriptEnabled)
        } finally {
          await page.close()
        }
      })
    }
  } finally {
    await browser.close()
  }
}

test('comparador de imágenes: teclado, toque y lectura estática', { timeout: 30_000 }, t =>
  checkCatalog(t, 'molecules/image-compare', async (page, width, enabled) => {
    const range = page.getByRole('slider', { name: 'Proporción en monocromo' })
    const images = page.locator('.mx-image-compare__stage img')
    assert.ok(await images.evaluateAll(items => items.every(img => img.complete && img.naturalWidth > 0)))
    if (!enabled) {
      assert.equal(await range.count(), 0)
      const [before, after] = await images.evaluateAll(items => items.map(img => img.getBoundingClientRect().x))
      assert.ok(before < after)
      return
    }
    await page.keyboard.press('Tab')
    assert.ok(await range.evaluate(input => input.matches(':focus-visible')))
    for (const [key, value, clip] of [['Home', '0', 'inset(0px 100% 0px 0px)'], ['End', '100', 'inset(0px 0% 0px 0px)']]) {
      await page.keyboard.press(key)
      assert.equal(await range.inputValue(), value)
      assert.equal(await range.getAttribute('aria-valuetext'), value + '%')
      assert.equal(await images.first().evaluate(img => getComputedStyle(img).clipPath), clip)
    }
    const bounds = await range.boundingBox()
    assert.ok(bounds.height >= 44)
    if (width === 320) {
      await page.touchscreen.tap(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
      assert.ok(Math.abs(Number(await range.inputValue()) - 50) <= 2)
    }
  }))

test('la demo del selector usa los tokens publicados y muestra la fila elegida', { timeout: 20_000 }, async () => {
  const browser = await chromium.launch({ timeout: 10_000 })
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 720 } })
    page.setDefaultTimeout(3000)
    await servePublishedFiles(page, '**')
    await page.goto(origin + base + 'terminal/picker.html')
    const query = page.getByRole('textbox', { name: 'Filtrar tokens' })
    await query.fill('accent')
    await query.press('ArrowDown')
    await query.press('Enter')
    assert.match(await page.getByRole('status').textContent(), /--color-accent-hover\s+#C396CF/)
    await query.fill('sin-coincidencias')
    assert.match(await page.locator('.picker-screen').innerText(), /Sin coincidencias/)
    assert.equal(await page.getByRole('button', { name: 'Elegir' }).getAttribute('aria-disabled'), 'true')
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  } finally {
    await browser.close()
  }
})

test('explorador de archivos: ramas, panel activo y lectura estática', { timeout: 30_000 }, t =>
  checkCatalog(t, 'organisms/file-reader', async (page, width, enabled) => {
    const panels = page.locator('.mx-file-reader__panel:visible')
    if (!enabled) {
      assert.equal(await panels.count(), 3)
      assert.equal(await page.getByRole('button').count(), 0)
      return
    }
    assert.equal(await panels.count(), 1)
    const tree = await page.getByRole('group', { name: 'Archivos del kit' }).boundingBox()
    const content = await page.locator('.mx-file-reader__content').boundingBox()
    assert.ok(width > 600 ? content.x > tree.x : content.y > tree.y)

    await page.keyboard.press('Tab') // mxvi/
    await page.keyboard.press('Tab') // install.sh
    await page.keyboard.press('Tab') // config/
    await page.keyboard.press('Enter')
    await page.keyboard.press('Tab') // terminal.env
    const selected = page.getByRole('button', { name: 'terminal.env' })
    assert.ok(await selected.evaluate(button => button.matches(':focus-visible')))
    await page.keyboard.press('Space')
    assert.equal(await selected.getAttribute('aria-pressed'), 'true')
    assert.equal(await page.getByRole('button', { name: 'install.sh' }).getAttribute('aria-pressed'), 'false')
    assert.equal(await page.getByRole('status').textContent(), 'mxvi/config/terminal.env')
    assert.equal(await panels.count(), 1)
    assert.match(await panels.innerText(), /NO_COLOR=1/)
  }))
