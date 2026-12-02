import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { compileScript, parse } from 'vue/compiler-sfc'
import { chromium } from 'playwright'
import ts from 'typescript'
import { createMarkdownRenderer } from 'vitepress'
import { transformPreviews } from '../docs/.vitepress/mx-preview.mjs'

const base = '/mxvi-design-system/'
const origin = 'http://catalog.test'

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

function contrast(first, second) {
  function luminance(rgb) {
    const [r, g, b] = rgb.match(/[\d.]+/g).slice(0, 3).map(value => {
      const channel = Number(value) / (rgb.startsWith('color(srgb ') ? 1 : 255)
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const a = luminance(first)
  const b = luminance(second)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

test('Configuración de tema aplica las paletas, guarda la selección y conserva el contraste', { timeout: 30_000 }, async () => {
  const source = await readFile(new URL('../docs/catalog/molecules/theme-settings.md', import.meta.url), 'utf8')
  const markup = source.match(/```html preview\r?\n([\s\S]*?)```/)[1]
  const browser = await chromium.launch({ timeout: 10_000 })
  try {
    const context = await browser.newContext({ viewport: { width: 320, height: 800 }, colorScheme: 'dark', reducedMotion: 'reduce' })
    const url = origin + base + 'appearance'
    for (const page of [await context.newPage(), await context.newPage()]) {
      page.setDefaultTimeout(3000)
      await servePublishedFiles(page, 'mxvi/**')
      await page.route(url, route => route.fulfill({
        contentType: 'text/html; charset=utf-8',
        body: `<!doctype html><html lang="es"><meta charset="utf-8">
          <meta name="viewport" content="width=device-width,initial-scale=1">
          <script src="${base}mxvi/themes.js"></script>
          <script>window.firstTheme = document.documentElement.dataset.mxTheme</script>
          <link rel="stylesheet" href="${base}mxvi/mxvi.css"><body>${markup}
          <div class="mx-brand-tile" data-brand="react"><span class="mx-brand-tile__title">React</span></div>
          <div class="mx-promo-tile"><p class="mx-promo-tile__subtitle">Promo</p></div></body></html>`,
      }))
      await page.goto(url)
    }
    const [page, peer] = context.pages()
    const select = page.getByRole('combobox', { name: 'Tema' })
    assert.equal(await page.evaluate(() => window.firstTheme), 'dark')
    assert.equal(await select.inputValue(), 'system')
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.ok((await select.boundingBox()).height >= 44)
    await page.keyboard.press('Tab')
    assert.ok(await select.evaluate(element => element.matches(':focus-visible')))
    await page.waitForFunction(() => getComputedStyle(document.activeElement).outlineWidth === '2px')
    await page.keyboard.press('ArrowDown')
    await page.waitForFunction(() => window.MXVITheme.get().preference === 'dark')
    await page.addStyleTag({ content: '* { transition-property: none !important; }' })

    const palettes = {
      dark: ['rgb(7, 7, 22)', 'dark'],
      light: ['rgb(248, 245, 252)', 'light'],
      inverted: ['rgb(247, 148, 29)', 'light'],
      'pantone-2027': ['rgb(133, 206, 209)', 'light'],
    }
    for (const [id, [background, scheme]] of Object.entries(palettes)) {
      await select.selectOption(id)
      const colors = await page.evaluate(() => {
        const input = document.querySelector('select')
        const probe = document.createElement('span')
        document.body.append(probe)
        const roles = ['text', 'text-secondary', 'accent', 'accent-hover', 'danger', 'success', 'hero-top', 'hero-mid', 'hero-bottom']
        const tokens = Object.fromEntries(roles.map(role => {
          probe.style.color = `var(--color-${role})`
          return [role, getComputedStyle(probe).color]
        }))
        probe.remove()
        return {
          background: getComputedStyle(document.body).backgroundColor,
          surface: getComputedStyle(input).backgroundColor,
          scheme: getComputedStyle(input).colorScheme,
          brandText: getComputedStyle(document.querySelector('.mx-brand-tile__title')).color,
          promoText: getComputedStyle(document.querySelector('.mx-promo-tile__subtitle')).color,
          tokens,
        }
      })
      assert.equal(colors.background, background, id)
      assert.equal(colors.scheme, scheme, id)
      if (id === 'pantone-2027') {
        assert.equal(colors.tokens['hero-top'], background, 'Aqua Splash protagoniza también el hero')
        assert.equal(colors.tokens['hero-bottom'], background, 'El hero no vuelve a un fondo oscuro')
      }
      for (const role of ['text', 'text-secondary', 'accent', 'accent-hover', 'danger', 'success']) {
        for (const surface of [colors.background, colors.surface]) {
          assert.ok(contrast(colors.tokens[role], surface) >= 4.5, `${id}: ${role} on ${surface}`)
        }
      }
      for (const hero of ['hero-top', 'hero-mid', 'hero-bottom']) {
        assert.ok(contrast(colors.tokens.text, colors.tokens[hero]) >= 4.5, `${id}: text on ${hero}`)
        assert.ok(contrast(colors.tokens.accent, colors.tokens[hero]) >= 3, `${id}: focus on ${hero}`)
      }
      if (scheme === 'light') {
        assert.equal(colors.brandText, 'rgb(255, 255, 255)')
        assert.equal(colors.promoText, 'rgb(184, 184, 197)')
      }
    }

    await peer.waitForFunction(() => document.documentElement.dataset.mxTheme === 'pantone-2027')
    assert.equal(await peer.getByRole('combobox', { name: 'Tema' }).inputValue(), 'pantone-2027')
    await page.reload()
    assert.equal(await page.evaluate(() => window.firstTheme), 'pantone-2027')
    await page.emulateMedia({ colorScheme: 'light' })
    assert.equal(await select.inputValue(), 'pantone-2027')
    await select.selectOption('system')
    await page.waitForFunction(() => document.documentElement.dataset.mxTheme === 'light')
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.waitForFunction(() => document.documentElement.dataset.mxTheme === 'dark')

    await page.evaluate(() => {
      const container = document.createElement('div')
      const lateSelect = document.createElement('select')
      lateSelect.setAttribute('data-mx-theme-select', '')
      container.append(lateSelect)
      document.body.append(container)
      window.MXVITheme.init(container)
    })
    const lateSelect = page.locator('select[data-mx-theme-select]').last()
    assert.equal(await lateSelect.locator('option').count(), 5)
    await lateSelect.selectOption('inverted')
    assert.equal(await select.inputValue(), 'inverted')
  } finally {
    await browser.close()
  }
})


test('Apariencia sincroniza el sitio y las vistas previas sin recrearlas', { timeout: 30_000 }, async () => {
  const { default: config } = await import('../docs/.vitepress/config.mts')
  const siteBase = config.base
  const docs = new URL('../docs/', import.meta.url)
  const catalogTheme = 'mxvi.catalog.theme'
  const siteHead = config.head.filter(([tag]) => tag === 'script')
  const head = siteHead.map(([tag, attrs, content]) =>
    '<' + tag + Object.entries(attrs).map(([name, value]) => ' ' + name + '="' + value + '"').join('') +
    '>' + (content ?? '') + '</' + tag + '>',
  ).join('')
  const appearance = config.themeConfig.nav.find(item => item.text === 'Apariencia')
  assert.equal(appearance.link, '/catalog/molecules/theme-settings')
  assert.equal(config.appearance, false)

  const [component, customCss, ...markdown] = await Promise.all([
    readFile(new URL('.vitepress/theme/MxPreview.vue', docs), 'utf8'),
    readFile(new URL('.vitepress/theme/custom.css', docs), 'utf8'),
    ...[appearance.link, '/catalog/atoms/buttons', '/catalog/organisms/execution-trace'].map(path =>
      readFile(new URL('.' + path + '.md', docs), 'utf8')),
  ])
  const { descriptor } = parse(component)
  const { content } = compileScript(descriptor, { id: 'mx-preview', inlineTemplate: true })
  const previewModule = ts.transpileModule(content, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  }).outputText
  const previews = markdown.flatMap(source =>
    [...transformPreviews(source, siteBase).matchAll(/<MxPreview code="([^"]+)"/g)].map(([, code]) => code),
  )
  const assets = new URL('dist/vue.esm-browser.js', import.meta.resolve('vue/package.json'))
  const browser = await chromium.launch({ timeout: 10_000 })
  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 1600 }, colorScheme: 'dark', reducedMotion: 'reduce',
    })
    const url = origin + siteBase
    await context.route(url + '**', route => {
      const request = new URL(route.request().url())
      const path = request.pathname.slice(siteBase.length)
      if (path.startsWith('mxvi/')) {
        return route.fulfill({ path: fileURLToPath(new URL('public/' + path, docs)) })
      }
      if (path === 'vue.js') return route.fulfill({ path: fileURLToPath(assets) })
      if (path === 'vitepress.js') {
        return route.fulfill({
          contentType: 'text/javascript',
          body: 'export const withBase = path => ' + JSON.stringify(siteBase) + ' + path.slice(1)',
        })
      }
      if (path === 'MxPreview.js') {
        return route.fulfill({ contentType: 'text/javascript', body: previewModule })
      }
      if (path) return route.abort()
      return route.fulfill({
        contentType: 'text/html; charset=utf-8',
        body: '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">' +
          (request.searchParams.has('dev') ? '' : head) +
          '<script>window.firstTheme = document.documentElement.dataset.mxTheme</script>' +
          '<link rel="stylesheet" href="' + siteBase + 'mxvi/mxvi.css"><style>' + customCss + '</style>' +
          '<main id="app"></main><script type="importmap">' +
          JSON.stringify({ imports: { vue: './vue.js', vitepress: './vitepress.js' } }) +
          '</script><script type="module">' +
          'import { createApp, h, ref } from "vue"; import MxPreview from "./MxPreview.js";' +
          'const show = ref(true); createApp(() => [' +
          'h("button", { id: "navigate", onClick: () => { show.value = !show.value } }, "Cambiar de página"),' +
          'show.value ? ' + JSON.stringify(previews) + '.map(code => h(MxPreview, { code, key: code })) : null' +
          ']).mount("#app")</script>',
      })
    })

    const page = await context.newPage()
    page.setDefaultTimeout(4000)
    await page.goto(url)
    const frames = page.locator('.mx-demo__frame')
    const theme = frames.first().contentFrame().getByRole('combobox', { name: 'Tema' })
    const trace = frames.last().contentFrame().locator('details').first()
    await trace.locator('summary').click()
    assert.equal(await page.evaluate(() => window.firstTheme), 'dark')
    assert.ok(await theme.evaluate(element => element.getBoundingClientRect().height >= 44))
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))

    for (const [id, background, dark] of [
      ['light', 'rgb(248, 245, 252)', false],
      ['inverted', 'rgb(247, 148, 29)', false],
      ['pantone-2027', 'rgb(133, 206, 209)', false],
      ['dark', 'rgb(7, 7, 22)', true],
    ]) {
      await theme.selectOption(id)
      assert.equal(await page.locator('html').getAttribute('data-mx-theme'), id)
      assert.equal(await page.locator('html').evaluate(el => el.classList.contains('dark')), dark)
      await page.waitForFunction(color => getComputedStyle(document.body).backgroundColor === color, background)
      for (const [index, frame] of (await frames.all()).entries()) {
        const body = frame.contentFrame().locator('body')
        const colors = await body.evaluate(el => [
          el.ownerDocument.documentElement.dataset.mxTheme, getComputedStyle(el).backgroundColor,
        ])
        assert.deepEqual(colors, [id, background], 'Vista previa ' + index)
      }

      const ctaFrame = frames.nth(2).contentFrame()
      const primary = ctaFrame.locator('.mx-button--cta')
      const secondary = ctaFrame.locator('.mx-button--cta-outline')
      await primary.hover()
      const ctaColors = await primary.evaluate(el => {
        const { color, backgroundColor } = getComputedStyle(el)
        return [color, backgroundColor]
      })
      assert.ok(contrast(...ctaColors) >= 4.5, id + ': CTA hover')
      assert.ok(contrast(await secondary.evaluate(el => getComputedStyle(el).color), background) >= 4.5, id + ': CTA outline')
      assert.ok(await trace.evaluate(el => el.open))
    }

    await theme.selectOption('pantone-2027')
    for (let n = 0; n < 2; n++) await page.locator('#navigate').click()
    assert.equal(await theme.inputValue(), 'pantone-2027')
    assert.equal(await frames.last().contentFrame().locator('html').getAttribute('data-mx-theme'), 'pantone-2027')
    assert.equal(await page.evaluate(key => localStorage.getItem(key), catalogTheme), 'pantone-2027')

    await page.reload()
    assert.equal(await page.evaluate(() => window.firstTheme), 'pantone-2027')
    assert.equal(await theme.inputValue(), 'pantone-2027')

    // Simulate a context that cannot store a new choice. The parent and the
    // iframe still share a single in-memory preference.
    await page.evaluate(() => {
      Storage.prototype.setItem = () => { throw new DOMException('Blocked', 'SecurityError') }
    })
    await theme.selectOption('system')
    await page.emulateMedia({ colorScheme: 'light' })
    await page.waitForFunction(() => document.documentElement.dataset.mxTheme === 'light')
    assert.equal(await frames.last().contentFrame().locator('html').getAttribute('data-mx-theme'), 'light')
    assert.equal(await theme.inputValue(), 'system')

    // Dev inserts the scripts after mounting rather than serving a static head.
    await page.goto(url + '?dev')
    await theme.waitFor()
    assert.equal(await theme.isDisabled(), true)
    await page.evaluate(tags => {
      for (const [, attrs, content] of tags) {
        const script = document.createElement('script')
        for (const [name, value] of Object.entries(attrs)) script.setAttribute(name, value)
        script.async = false
        script.textContent = content ?? ''
        document.head.append(script)
      }
    }, siteHead)
    await page.waitForFunction(() => document.documentElement.dataset.mxTheme === 'pantone-2027')
    assert.equal(await page.locator('html').evaluate(el => el.classList.contains('dark')), false)
    assert.equal(await theme.inputValue(), 'pantone-2027')
    assert.equal(await theme.isEnabled(), true)
  } finally {
    await browser.close()
  }
})

test('el selector de lenguaje de Botones muestra el foco y cambia de panel', { timeout: 30_000 }, async () => {
  const docs = new URL('../docs/', import.meta.url)
  const markdown = await readFile(new URL('catalog/atoms/buttons.md', docs), 'utf8')
  const renderer = await createMarkdownRenderer(fileURLToPath(docs), {}, base)
  const catalog = renderer.render(transformPreviews(markdown, base))
    .replace(/<MxPreview\b[^>]*\/>/g, '<div class="mx-demo"></div>')
  const vitepress = new URL('dist/client/', import.meta.resolve('vitepress/package.json'))
  const [variables, defaultCss, tokens, themeCss, codeGroups] = await Promise.all([
    readFile(new URL('theme-default/styles/vars.css', vitepress), 'utf8'),
    readFile(new URL('theme-default/styles/components/vp-code-group.css', vitepress), 'utf8'),
    readFile(new URL('../mxvi/tokens.css', import.meta.url), 'utf8'),
    readFile(new URL('.vitepress/theme/custom.css', docs), 'utf8'),
    readFile(new URL('app/composables/codeGroups.js', vitepress), 'utf8'),
  ])

  const browser = await chromium.launch({ timeout: 10_000 })
  try {
    const page = await browser.newPage()
    page.setDefaultTimeout(3000)
    // Run the real code-group client with the production Vite environment.
    await page.route(origin + '/code-groups.js', route => route.fulfill({
      contentType: 'text/javascript',
      body: `import.meta.env = { DEV: false }; ${codeGroups}\nuseCodeGroups();`,
    }))
    await page.route(origin + '/vitepress.js', route => route.fulfill({
      contentType: 'text/javascript',
      body: 'export const inBrowser = true; export const onContentUpdated = () => {};',
    }))
    const url = origin + base + 'catalog/atoms/buttons'
    await page.route(url, route => route.fulfill({
      contentType: 'text/html; charset=utf-8',
      body: `<!doctype html><html lang="es" class="dark"><meta charset="utf-8">
        <style>${variables}\n${defaultCss}\n${tokens}\n${themeCss}</style>
        <script type="importmap">{"imports":{"vitepress":"/vitepress.js"}}</script>
        <script type="module" src="/code-groups.js"></script>
        <body><main class="vp-doc">${catalog}</main></body></html>`,
    }))
    await page.goto(url)

    const group = page.locator('.vp-code-group').first()
    const html = group.getByRole('radio', { name: 'HTML', exact: true })
    const react = group.getByRole('radio', { name: 'React', exact: true })
    const htmlLabel = group.locator('label[data-title="HTML"]')
    const reactLabel = group.locator('label[data-title="React"]')
    const panel = group.locator('.blocks > div:visible code')
    const readOutline = label => label.evaluate(element => {
      const style = getComputedStyle(element)
      return [style.outlineWidth, style.outlineStyle, style.outlineColor]
    })
    const accent = await page.evaluate(() => {
      const probe = document.createElement('span')
      probe.style.color = 'var(--color-accent)'
      document.body.append(probe)
      const color = getComputedStyle(probe).color
      probe.remove()
      return color
    })
    const focusOutline = ['2px', 'solid', accent]

    assert.ok(await html.isChecked())
    assert.equal((await readOutline(htmlLabel))[1], 'none')
    assert.match(await panel.innerText(), /<div class="mx-row">/)

    await page.locator('table').first().focus()
    await page.keyboard.press('Tab')
    assert.ok(await html.evaluate(input => input.matches(':focus-visible')))
    assert.deepEqual(await readOutline(htmlLabel), focusOutline)

    await page.keyboard.press('ArrowRight')
    assert.ok(await react.isChecked())
    assert.ok(await react.evaluate(input => input.matches(':focus-visible')))
    assert.equal((await readOutline(htmlLabel))[1], 'none')
    assert.deepEqual(await readOutline(reactLabel), focusOutline)
    assert.match(await panel.innerText(), /export function Example/)

    await page.keyboard.press('Tab')
    assert.ok(await group.evaluate(element => !element.querySelector('.tabs').contains(document.activeElement)))
    assert.ok(await react.isChecked())
    assert.equal((await readOutline(reactLabel))[1], 'none')

    await htmlLabel.click()
    assert.ok(await html.isChecked())
    assert.match(await panel.innerText(), /<div class="mx-row">/)
  } finally {
    await browser.close()
  }
})

test('las imágenes y los logotipos originales se renderizan en las demos', { timeout: 30_000 }, async () => {
  const examples = [
    'atoms/media', 'molecules/brand-tile', 'molecules/navigation',
    'organisms/hero-bento', 'organisms/promo',
  ]
  const previews = await Promise.all(examples.map(async name => {
    const markdown = await readFile(new URL(`../docs/catalog/${name}.md`, import.meta.url), 'utf8')
    return [...transformPreviews(markdown, base).matchAll(/<MxPreview code="([^"]+)"/g)]
      .map(([, code]) => Buffer.from(code, 'base64').toString('utf8')).join('\n')
  }))
  const browser = await chromium.launch({ timeout: 10_000 })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    await servePublishedFiles(page, 'mxvi/**')
    await page.route(origin + '/', route => route.fulfill({
      contentType: 'text/html; charset=utf-8',
      body: `<!doctype html><link rel="stylesheet" href="${base}mxvi/mxvi.css"><body>${previews.join('\n')}`,
    }))
    await page.goto(origin + '/', { timeout: 10_000 })
    const photos = await page.locator('img[src*="/examples/"]').evaluateAll(async images => {
      await Promise.all(images.map(img => {
        img.loading = 'eager'
        return img.decode()
      }))
      return images.map(img => new URL(img.src).pathname.split('/').pop())
    })
    assert.deepEqual([...new Set(photos)].sort(), ['entry-01.webp', 'moises-hero.jpg', 'pic01.webp'])
    const logos = page.locator('use[href*="brand-sprite.svg#"]')
    assert.ok((await logos.count()) > 0)
    const emptyLogos = await logos.evaluateAll(uses =>
      uses.filter(use => {
        const { width, height } = use.getBBox()
        return width === 0 || height === 0
      }).map(use => use.getAttribute('href')))
    assert.deepEqual(emptyLogos, [])
  } finally {
    await browser.close()
  }
})

test('los ejemplos reutilizables cargan imágenes y símbolos desde una carpeta local', { timeout: 30_000 }, async () => {
  const docs = new URL('../docs/', import.meta.url)
  const renderer = await createMarkdownRenderer(fileURLToPath(docs), {}, base)
  const examples = ['atoms/buttons', 'organisms/profile', 'organisms/promo', 'molecules/image-compare']
  const snippets = await Promise.all(examples.map(async name => {
    const markdown = await readFile(new URL(`public/markdown/catalog/${name}.md`, docs), 'utf8')
    return renderer.parse(markdown, {})
      .filter(token => token.type === 'fence' && token.info.startsWith('html preview'))
      .map(token => token.content).join('\n')
  }))
  const browser = await chromium.launch({ timeout: 10_000 })
  try {
    const page = await browser.newPage()
    const requestsOutsidePackage = []
    const rejectRequest = route => {
      requestsOutsidePackage.push(route.request().url())
      return route.abort()
    }
    await page.route('**/*', rejectRequest)
    await servePublishedFiles(page, 'mxvi/**')
    await page.route(origin + base + 'mxvi/assets/examples/**', rejectRequest)
    await page.route(origin + base + 'example.html', route => route.fulfill({
      contentType: 'text/html; charset=utf-8',
      body: `<!doctype html><link rel="stylesheet" href="./mxvi/mxvi.css"><body>${snippets.join('\n')}`,
    }))
    await page.goto(origin + base + 'example.html', { timeout: 10_000 })
    const photos = await page.locator('img').evaluateAll(async images => {
      await Promise.all(images.map(img => {
        img.loading = 'eager'
        return img.decode()
      }))
      return images.map(img => new URL(img.src).pathname.split('/').pop())
    })
    assert.deepEqual([...new Set(photos)].sort(), ['article-cover.svg', 'profile-illustration.svg', 'promo-illustration.svg'])
    const symbols = await page.locator('use').evaluateAll(uses => uses.map(use => {
      const { width, height } = use.getBBox()
      return { href: use.getAttribute('href'), visible: width > 0 && height > 0 }
    }))
    assert.ok(symbols.some(symbol => symbol.href.endsWith('#icon-repository')))
    for (const symbol of symbols) assert.ok(symbol.visible, symbol.href)
    assert.deepEqual(requestsOutsidePackage, [])
  } finally {
    await browser.close()
  }
})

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
