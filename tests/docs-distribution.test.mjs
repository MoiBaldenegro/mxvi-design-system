import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { buffer } from 'node:stream/consumers'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import crc32 from 'crc-32'
import ts from 'typescript'
import { createMarkdownRenderer } from 'vitepress'
import yauzl from 'yauzl'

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

test('docs:prepare distributes intact ZIPs and publishes the applicable notices', async t => {
  // Generate from source in an isolated copy so tracked ZIPs and public files
  // cannot hide missing output or be modified by npm test.
  const fixture = await mkdtemp(path.join(root, 'node_modules', '.mxvi-distribution-'))
  t.after(() => rm(fixture, { recursive: true, force: true }))
  const docsSource = path.join(root, 'docs')
  await Promise.all([
    ...['LICENSE', 'AGENTS.md', 'mxvi', 'terminal', 'scripts/prepare-docs.mjs'].map(file =>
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
  for (const [published, source] of [...Object.entries(legalFiles), ...extensions.map(file => [file, file])]) {
    const bytes = await readFile(path.join(root, source))
    assert.deepEqual(await readFile(path.join(publicRoot, published)), bytes, published)
    expected.set(published, bytes)
  }
  const bundle = await readFile(path.join(publicRoot, 'mxvi/mxvi.css'), 'utf8')
  for (const extension of extensions) assert.ok(bundle.includes(expected.get(extension).toString()))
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

    const previewSource = await readFile(path.join(docsSource, '.vitepress/mx-preview.ts'), 'utf8')
    const { outputText } = ts.transpileModule(previewSource, {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    })
    const { transformPreviews } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)
    const catalog = path.join(publicRoot, 'markdown/catalog')
    const previewImages = new Set()
    const previewSymbols = new Set()
    for (const file of await readdir(catalog, { recursive: true })) {
      if (!file.endsWith('.md')) continue
      const source = await readFile(path.join(catalog, file), 'utf8')
      for (const [, code] of transformPreviews(source, base).matchAll(/<MxPreview code="([^"]+)"/g)) {
        const preview = Buffer.from(code, 'base64').toString('utf8')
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
      if (platform === '-terminal') {
        const { stdout } = await exec(process.execPath, ['terminal/tokens.mjs', 'list', '#b37ac2', '--json'], {
          cwd: path.join(fixture, 'extracted'), timeout: 3000,
        })
        assert.deepEqual(JSON.parse(stdout), [{ name: '--color-accent', value: '#B37AC2' }])
      }
    })
  }
})
