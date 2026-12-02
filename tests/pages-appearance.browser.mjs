import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname } from 'node:path'
import { test } from 'node:test'
import { chromium } from 'playwright'

const base = '/mxvi-design-system/'
const dist = new URL('../docs/.vitepress/dist/', import.meta.url)
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
}

async function serveArtifact(request, response) {
  const { pathname } = new URL(request.url, 'http://localhost')
  const route = pathname.slice(base.length)
  if (!pathname.startsWith(base) || !/^[\w./-]*$/.test(route) || route.split('/').includes('..')) {
    response.writeHead(404).end()
    return
  }
  const file = pathname.endsWith('/') ? route + 'index.html' : extname(route) ? route : route + '.html'
  try {
    const body = await readFile(new URL('./' + file, dist))
    response.writeHead(200, {
      'Content-Type': contentTypes[extname(file)] ?? 'application/octet-stream',
    }).end(body)
  } catch (error) {
    response.writeHead(error.code === 'ENOENT' ? 404 : 500).end()
  }
}

test('Apariencia conserva Invertido y Pantone 2027 en Botones y sus dos vistas previas tras recargar', { timeout: 75_000 }, async t => {
  const publishedUrl = process.env.MXVI_PAGES_URL
  const expectedSha = process.env.GITHUB_SHA
  let site
  if (publishedUrl) {
    site = new URL(publishedUrl.endsWith('/') ? publishedUrl : publishedUrl + '/')
  } else {
    await readFile(new URL('catalog/atoms/buttons.html', dist))
    const server = createServer(serveArtifact)
    await new Promise((resolve, reject) => {
      server.once('error', reject)
      server.listen(0, '127.0.0.1', resolve)
    })
    t.after(() => new Promise(resolve => {
      server.close(resolve)
      server.closeAllConnections()
    }))
    site = new URL(base, 'http://127.0.0.1:' + server.address().port)
  }

  assert.equal(site.pathname, base)
  const buttons = new URL('catalog/atoms/buttons', site)
  const appearance = new URL('catalog/molecules/theme-settings', site)
  t.diagnostic(`URL: ${buttons.href}`)
  if (expectedSha) t.diagnostic(`SHA esperado: ${expectedSha}`)
  const browser = await chromium.launch({ timeout: 10_000 })
  t.after(() => browser.close())
  const page = await browser.newPage({
    colorScheme: 'dark',
    viewport: { width: 1440, height: 1000 },
    extraHTTPHeaders: { 'Cache-Control': 'no-cache' },
  })
  page.setDefaultTimeout(5_000)
  page.setDefaultNavigationTimeout(10_000)

  async function checkSha() {
    if (expectedSha) {
      const actualSha = await page.locator('meta[name="mxvi-build-sha"]').getAttribute('content')
      assert.equal(actualSha, expectedSha, 'SHA del documento servido')
    }
  }

  const response = await page.goto(buttons.href)
  assert.equal(response.status(), 200)
  const lastModified = await response.headerValue('last-modified')
  if (lastModified) t.diagnostic(`Last-Modified de Botones: ${lastModified}`)
  await checkSha()
  const preview = '.mx-demo__frame'
  const aquaSplash = { background: 'rgb(133, 206, 209)', scheme: 'light' }

  async function checkTheme(document, id, label) {
    const root = document.locator(`html[data-mx-theme="${id}"]`)
    await root.waitFor({ state: 'attached' })
    if (id === 'pantone-2027') {
      const colors = await root.evaluate(el => ({
        background: getComputedStyle(el.ownerDocument.body).backgroundColor,
        scheme: getComputedStyle(el).colorScheme,
      }))
      assert.deepEqual(colors, aquaSplash, label)
    }
  }

  async function checkButtons(id) {
    await page.getByRole('heading', { name: 'Botones', level: 1 }).waitFor()
    await checkTheme(page, id, 'Documento de Botones')
    const frames = page.locator(preview)
    assert.equal(await frames.count(), 2)
    for (const frame of await frames.all()) {
      await frame.scrollIntoViewIfNeeded()
      await checkTheme(frame.contentFrame(), id, 'Vista previa de Botones')
    }
  }

  for (const id of ['inverted', 'pantone-2027']) {
    await page.getByRole('link', { name: 'Apariencia', exact: true }).click()
    await page.waitForURL(appearance.href)
    await page.getByRole('heading', { name: 'Configuración de tema', level: 1 }).waitFor()
    await page.frameLocator(preview).getByRole('combobox', { name: 'Tema' }).selectOption(id)
    await checkTheme(page, id, 'Documento de Apariencia')

    await page.getByRole('link', { name: 'Botones', exact: true }).click()
    await page.waitForURL(buttons.href)
    await checkButtons(id)
    assert.equal((await page.reload()).status(), 200)
    await checkSha()
    await checkButtons(id)
  }

  t.diagnostic(`Pantone 2027 en Botones y sus vistas previas: ${aquaSplash.background}, color-scheme ${aquaSplash.scheme}`)
})
