import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { cp, mkdtemp, readFile, rm } from 'node:fs/promises'
import path from 'node:path'
import { buffer } from 'node:stream/consumers'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import crc32 from 'crc-32'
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
  for (const [published, source] of Object.entries(legalFiles)) {
    const bytes = await readFile(path.join(root, source))
    assert.deepEqual(await readFile(path.join(publicRoot, published)), bytes, published)
    expected.set(published, bytes)
  }

  const sprite = await readFile(path.join(publicRoot, 'mxvi/assets/sprite.svg'), 'utf8')
  const notices = expected.get('mxvi/THIRD-PARTY-NOTICES.md').toString()
  const symbols = [...sprite.matchAll(/<symbol\s+id="([^"]+)"/g)].map(match => match[1])
  const documented = notices.split('\n').filter(line => line.startsWith('| `'))
    .flatMap(line => [...line.split('|')[1].matchAll(/`([^`]+)`/g)].map(match => match[1]))
  assert.deepEqual(documented.sort(), symbols.sort(), 'sprite symbol inventory')

  const base = '/mxvi-design-system/'
  const renderer = await createMarkdownRenderer(docsSource, {}, base)
  const guide = await readFile(path.join(publicRoot, 'markdown/catalog/install.md'), 'utf8')
  const html = renderer.render(guide, { cleanUrls: true })
  assert.ok(html.includes(`href="https://moibaldenegro.github.io${base}mxvi/LICENSE"`))
  assert.ok(html.includes(`href="https://moibaldenegro.github.io${base}mxvi/THIRD-PARTY-NOTICES.md"`))

  for (const platform of ['', '-web', '-desktop', '-mobile', '-terminal']) {
    const folder = `mxvi-design-system${platform}`
    const name = `mxvi${platform || '-design-system'}-markdown.zip`
    await t.test(name, async () => {
      const zip = await yauzl.openPromise(path.join(publicRoot, 'downloads', name), { autoClose: false })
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
          if (remaining.has(relative)) {
            assert.deepEqual(content, remaining.get(relative), entry.fileName)
            remaining.delete(relative)
          }
        }
        assert.deepEqual([...remaining.keys()], [], 'Missing notices')
      } finally {
        zip.close()
      }
    })
  }
})
