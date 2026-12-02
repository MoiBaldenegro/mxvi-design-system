import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { buffer } from 'node:stream/consumers'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import crc32 from 'crc-32'
import { createMarkdownRenderer } from 'vitepress'
import yauzl from 'yauzl'
import { transformPreviews } from '../docs/.vitepress/mx-preview.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const exec = promisify(execFile)
const legalFiles = {
  'mxvi/LICENSE': 'LICENSE',
  'mxvi/fonts/LICENSE.txt': 'mxvi/fonts/LICENSE.txt',
  'mxvi/THIRD-PARTY-NOTICES.md': 'mxvi/THIRD-PARTY-NOTICES.md',
  'mxvi/assets/licenses/Heroicons-MIT.txt': 'mxvi/assets/licenses/Heroicons-MIT.txt',
  'mxvi/assets/licenses/SVGL-MIT.txt': 'mxvi/assets/licenses/SVGL-MIT.txt',
}
const examplesPath = 'mxvi/assets/examples'
const exampleFiles = [
  'article-cover.svg', 'brand-sprite.svg', 'entry-01.webp', 'moises-hero.jpg',
  'pic01.webp', 'profile-illustration.svg', 'promo-illustration.svg',
]
const spritePath = 'mxvi/assets/sprite.svg'
const demoSpritePath = `${examplesPath}/brand-sprite.svg`

function tableIds(markdown) {
  return markdown.split('\n').filter(line => line.startsWith('| `'))
    .flatMap(line => [...line.split('|')[1].matchAll(/`([^`]+)`/g)].map(match => match[1]))
}

function assetUrls(html) {
  const urls = []
  for (const [, tag, attributes] of html.matchAll(/<(img|image|source|use|script|link)\b([^>]*)>/g)) {
    for (const [, name, value] of attributes.matchAll(/\s(src|srcset|href|xlink:href)=["']([^"']+)["']/g)) {
      if (name === 'srcset') urls.push(...value.split(',').map(candidate => candidate.trim().split(/\s+/)[0]))
      else if (name === 'src' || ['image', 'use', 'link'].includes(tag)) urls.push(value)
    }
  }
  for (const [, url] of html.matchAll(/\burl\(\s*["']?([^"')\s]+)["']?\s*\)/g)) urls.push(url)
  return urls
}

function fences(renderer, markdown, type) {
  return renderer.parse(markdown, {}).filter(token => token.type === 'fence' && type.test(token.info.trim()))
}

test('docs:prepare distributes intact ZIPs and publishes the applicable notices', async t => {
  // Generate from source in an isolated copy so tracked ZIPs and public files
  // cannot hide missing output or be modified by npm test.
  const fixture = await mkdtemp(path.join(root, 'node_modules', '.mxvi-distribution-'))
  t.after(() => rm(fixture, { recursive: true, force: true }))
  const docsSource = path.join(root, 'docs')
  await Promise.all([
    ...['LICENSE', 'AGENTS.md', 'mxvi', 'terminal', 'scripts/prepare-docs.mjs', 'scripts/catalog-examples.mjs'].map(file =>
      cp(path.join(root, file), path.join(fixture, file), { recursive: true })),
    cp(docsSource, path.join(fixture, 'docs'), {
      recursive: true,
      filter: source => {
        const [dir, asset] = path.relative(docsSource, source).split(path.sep)
        if (dir === '.vitepress') return false
        return dir !== 'public' || asset === undefined || ['brand', 'licenses'].includes(asset)
      },
    }),
  ])
  await exec(process.execPath, ['scripts/prepare-docs.mjs'], { cwd: fixture, timeout: 30000 })

  const publicRoot = path.join(fixture, 'docs', 'public')
  const expected = new Map()
  const extensions = ['image-compare', 'file-reader'].map(name => `mxvi/extensions/${name}.css`)
  const illustrations = ['article-cover.svg', 'profile-illustration.svg', 'promo-illustration.svg']
    .map(file => [`mxvi/assets/illustrations/${file}`, `${examplesPath}/${file}`])
  for (const [published, source] of [...Object.entries(legalFiles), ...extensions.map(file => [file, file]), ...illustrations]) {
    const bytes = await readFile(path.join(root, source))
    assert.deepEqual(await readFile(path.join(publicRoot, published)), bytes, published)
    expected.set(published, bytes)
  }
  const bundle = await readFile(path.join(publicRoot, 'mxvi/mxvi.css'), 'utf8')
  for (const extension of extensions) assert.ok(bundle.includes(expected.get(extension).toString()))
  for (const file of ['themes.css', 'themes.js']) {
    const relative = `mxvi/${file}`
    const bytes = await readFile(path.join(root, relative))
    assert.deepEqual(await readFile(path.join(publicRoot, relative)), bytes)
    expected.set(relative, bytes)
  }
  assert.ok(bundle.includes(expected.get('mxvi/themes.css').toString()))
  for (const file of ['implementation/themes.md', 'catalog/molecules/theme-settings.md']) {
    const bytes = await readFile(path.join(root, 'docs', file))
    assert.deepEqual(await readFile(path.join(publicRoot, 'markdown', file)), bytes)
    expected.set(file, bytes)
  }
  for (const file of ['picker.html', 'token-picker.mjs', 'theme.mjs']) {
    const relative = `terminal/${file}`
    assert.deepEqual(await readFile(path.join(publicRoot, relative)), await readFile(path.join(root, relative)))
  }

  const spriteBytes = await readFile(path.join(root, spritePath))
  assert.deepEqual(await readFile(path.join(publicRoot, spritePath)), spriteBytes)
  expected.set(spritePath, spriteBytes)
  const sprite = spriteBytes.toString()
  const notices = expected.get('mxvi/THIRD-PARTY-NOTICES.md').toString()
  const [inventory, retired] = notices.split('### Variantes retiradas')
  const symbols = [...sprite.matchAll(/<symbol\s+id="([^"]+)"/g)].map(match => match[1])
  assert.equal(new Set(symbols).size, symbols.length, 'unique symbol IDs')
  assert.deepEqual(tableIds(inventory).sort(), symbols.sort(), 'sprite symbol inventory')
  assert.ok(tableIds(retired).length > 0, 'retirement inventory')
  for (const id of tableIds(retired)) assert.ok(!symbols.includes(id), `Retired symbol: ${id}`)

  const base = '/mxvi-design-system/'
  const renderer = await createMarkdownRenderer(docsSource, {}, base)
  const guide = await readFile(path.join(publicRoot, 'markdown/catalog/install.md'), 'utf8')
  const html = renderer.render(guide, { cleanUrls: true })
  assert.ok(html.includes(`href="https://moibaldenegro.github.io${base}mxvi/LICENSE"`))
  assert.ok(html.includes(`href="https://moibaldenegro.github.io${base}mxvi/THIRD-PARTY-NOTICES.md"`))

  const catalog = path.join(docsSource, 'catalog')
  const snippets = new Map()
  const historicalPages = []
  await t.test('catalog links and previews resolve under the Pages base', async () => {
    const index = await readFile(path.join(publicRoot, 'markdown/catalog/index.md'), 'utf8')
    assert.ok(renderer.render(index).includes(`href="${base}${spritePath}"`))
    assert.deepEqual((await readdir(path.join(publicRoot, examplesPath))).sort(), exampleFiles)
    for (const name of exampleFiles) {
      const file = `${examplesPath}/${name}`
      assert.ok(html.includes(`href="${base}${file}"`), `Missing notice link: ${file}`)
      assert.deepEqual(await readFile(path.join(publicRoot, file)), await readFile(path.join(root, file)))
    }
    const demoSprite = await readFile(path.join(publicRoot, demoSpritePath), 'utf8')
    const demoSymbols = [...demoSprite.matchAll(/<symbol\s+id="([^"]+)"/g)].map(match => match[1]).sort()
    assert.deepEqual(demoSymbols, [
      'anthropic-wordmark', 'aws', 'claude', 'claude-code', 'cloudflare-cloud',
      'github', 'github-wordmark', 'htb', 'linkedin', 'nestjs', 'node', 'react',
      'typescript', 'x', 'youtube',
    ])

    const previewImages = new Set()
    const previewSymbols = new Set()
    for (const file of await readdir(catalog, { recursive: true })) {
      if (!file.endsWith('.md')) continue
      const source = await readFile(path.join(catalog, file), 'utf8')
      const transformed = transformPreviews(source, base)
      const blocks = fences(renderer, source, /^html preview\b/)
      const previews = [...transformed.matchAll(/<MxPreview code="([^"]+)"/g)]
      assert.equal(previews.length, blocks.length, file)
      if (blocks.some(block => block.content.includes(`/${examplesPath}/`))) historicalPages.push(file)
      if (blocks.length) {
        const tabs = fences(renderer, transformed, /\[(HTML|React|Vue|Svelte|Angular|Astro)\]$/)
        assert.equal(tabs.length, blocks.length * 6, file)
        snippets.set(`catalog/${file.split(path.sep).join('/')}`, tabs)
      }
      for (const [index, [, code]] of previews.entries()) {
        const preview = Buffer.from(code, 'base64').toString('utf8')
        assert.deepEqual(assetUrls(preview), assetUrls(blocks[index].content).map(url => url.replace(/^\//, base)), file)
        for (const [, url] of preview.matchAll(/(?:href|src)="([^"]*\/mxvi\/assets\/[^"]+)"/g)) {
          assert.ok(url.startsWith(base), `${file}: ${url}`)
          const [asset, id] = url.slice(base.length).split('#')
          await readFile(path.join(publicRoot, asset))
          if (asset === demoSpritePath) {
            assert.ok(demoSymbols.includes(id), `${file}: unknown demo symbol ${id}`)
            previewSymbols.add(id)
          } else if (asset === spritePath) {
            assert.ok(symbols.includes(id), `${file}: unknown symbol ${id}`)
          } else if (asset.startsWith(`${examplesPath}/`)) {
            previewImages.add(path.basename(asset))
          }
        }
      }
    }
    assert.equal(historicalPages.length, 12)
    assert.deepEqual([...previewSymbols].sort(), demoSymbols)
    assert.deepEqual([...previewImages].sort(), ['article-cover.svg', 'entry-01.webp', 'moises-hero.jpg', 'pic01.webp'])
  })

  for (const platform of ['', '-web', '-desktop', '-mobile', '-terminal']) {
    const folder = `mxvi-design-system${platform}`
    const name = `mxvi${platform || '-design-system'}-markdown.zip`
    await t.test(name, async () => {
      const zip = await yauzl.openPromise(path.join(publicRoot, 'downloads', name), { autoClose: false })
      const executable = platform === '-terminal'
        ? new Set(['terminal/tokens.mjs', 'terminal/token-picker.mjs', 'terminal/picker-session.mjs', 'terminal/theme.mjs', 'mxvi/tokens.css'])
        : new Set()
      const checkCatalog = platform === '' || platform === '-web'
      const files = new Map()
      try {
        const remaining = new Map(expected)
        const names = new Set()
        for await (const entry of zip.eachEntry()) {
          assert.ok(entry.fileName.startsWith(`${folder}/`), entry.fileName)
          assert.ok(!names.has(entry.fileName), `Duplicate ${entry.fileName}`)
          names.add(entry.fileName)
          const content = await buffer(await zip.openReadStreamPromise(entry))
          assert.equal(crc32.buf(content) >>> 0, entry.crc32, entry.fileName)
          const relative = entry.fileName.slice(folder.length + 1)
          assert.ok(!relative.startsWith(`${examplesPath}/`), entry.fileName)
          if (checkCatalog) files.set(relative, content)
          if (executable.delete(relative)) {
            const destination = path.join(fixture, 'extracted', relative)
            await mkdir(path.dirname(destination), { recursive: true })
            await writeFile(destination, content)
          }
          if (remaining.has(relative)) {
            assert.deepEqual(content, remaining.get(relative), entry.fileName)
            remaining.delete(relative)
          }
        }
        assert.deepEqual([...remaining.keys()], [], 'Missing package files')
        assert.deepEqual([...executable], [], 'Missing picker runtime')
      } finally {
        zip.close()
      }
      if (checkCatalog) {
        const checkAsset = (url, file) => {
          assert.match(url, /^\.\/mxvi\//, `${file}: ${url}`)
          const [asset, id] = url.slice(2).split('#')
          const bytes = files.get(asset)
          assert.ok(bytes, `${file}: missing ${url}`)
          if (id) {
            const ids = [...bytes.toString().matchAll(/<symbol\s+id="([^"]+)"/g)].map(match => match[1])
            assert.ok(ids.includes(id), `${file}: missing SVG symbol ${url}`)
          }
        }
        for (const [file, tabs] of snippets) {
          const bytes = files.get(file)
          assert.ok(bytes, `Missing ${file}`)
          const blocks = fences(renderer, bytes.toString(), /^html preview\b/)
          assert.equal(blocks.length * 6, tabs.length, file)
          for (const [index, block] of blocks.entries()) {
            const urls = assetUrls(block.content)
            for (const url of urls) checkAsset(url, file)
            for (const tab of tabs.slice(index * 6, (index + 1) * 6)) {
              const tabUrls = assetUrls(tab.content)
              for (const url of tabUrls) checkAsset(url, file)
              assert.deepEqual(tabUrls.filter(url => url !== './mxvi/mxvi.css'), urls, `${file}: ${tab.info}`)
            }
          }
        }
      }
      if (platform === '-terminal') {
        const { stdout } = await exec(process.execPath, ['terminal/tokens.mjs', 'list', '#b37ac2', '--json'], {
          cwd: path.join(fixture, 'extracted'), timeout: 3000,
        })
        assert.deepEqual(JSON.parse(stdout), [{ name: '--color-accent', value: '#B37AC2' }])
      }
    })
  }
})
