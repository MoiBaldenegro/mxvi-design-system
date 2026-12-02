import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import archiver from 'archiver'
import { createWriteStream } from 'node:fs'
import { monitorPreview } from '../terminal/preview.mjs'
import { portableCatalog, portableIllustrations } from './catalog-examples.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const docsRoot = path.join(root, 'docs')
const publicRoot = path.join(docsRoot, 'public')
const markdownOutput = path.join(publicRoot, 'markdown')
const downloadsOutput = path.join(publicRoot, 'downloads')

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true })
  const result = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) result.push(...await walk(full))
    else if (entry.isFile() && entry.name.endsWith('.md')) result.push(full)
  }
  return result
}

await fs.rm(markdownOutput, { recursive: true, force: true })
await fs.mkdir(markdownOutput, { recursive: true })
await fs.mkdir(downloadsOutput, { recursive: true })

const sourceFiles = (await walk(docsRoot))
  .filter(file => !file.includes(`${path.sep}.vitepress${path.sep}`))
  .filter(file => !file.includes(`${path.sep}public${path.sep}`))
  .sort()

const docs = []
for (const source of sourceFiles) {
  const relative = path.relative(docsRoot, source).replaceAll(path.sep, '/')
  const markdown = await fs.readFile(source, 'utf8')
  const content = relative.startsWith('catalog/') ? portableCatalog(markdown) : markdown
  const destination = path.join(markdownOutput, relative)
  await fs.mkdir(path.dirname(destination), { recursive: true })
  await fs.writeFile(destination, content)
  docs.push({ relative, content })
}

// Platform bundles: the shared core plus one platform guide, published as a
// single context file for fetching and as a zip to drop into a local project.
const PLATFORMS = [
  { id: 'web', label: 'Web', zip: 'mxvi-web-markdown.zip' },
  { id: 'desktop', label: 'Desktop', zip: 'mxvi-desktop-markdown.zip' },
  { id: 'mobile', label: 'Mobile', zip: 'mxvi-mobile-markdown.zip' },
  { id: 'terminal', label: 'Terminal', zip: 'mxvi-terminal-markdown.zip', pages: ['index', 'foundations', 'components', 'monitor', 'token-picker'] },
]

// Component catalog: the concrete look, shared by every platform.
const CATALOG_DOCS = [
  'catalog/visual-dna.md',
  'catalog/master-prompt.md',
  'catalog/index.md',
  'catalog/install.md',
  'catalog/atoms/buttons.md',
  'catalog/atoms/typography.md',
  'catalog/atoms/tags.md',
  'catalog/atoms/inputs.md',
  'catalog/atoms/media.md',
  'catalog/molecules/search.md',
  'catalog/molecules/navigation.md',
  'catalog/molecules/cards.md',
  'catalog/molecules/brand-tile.md',
  'catalog/molecules/content.md',
  'catalog/molecules/result-row.md',
  'catalog/molecules/image-compare.md',
  'catalog/molecules/theme-settings.md',
  'catalog/organisms/navbar.md',
  'catalog/organisms/footer.md',
  'catalog/organisms/hero-bento.md',
  'catalog/organisms/profile.md',
  'catalog/organisms/article.md',
  'catalog/organisms/promo.md',
  'catalog/organisms/execution-trace.md',
  'catalog/organisms/file-reader.md',
  'catalog/exploration.md',
  'catalog/templates.md',
]

const CORE_DOCS = [
  'ai/agent-instructions.md',
  ...CATALOG_DOCS,
  'platforms/index.md',
  'foundations/colors.md',
  'foundations/typography.md',
  'foundations/spacing-layout.md',
  'foundations/geometry-effects.md',
  'foundations/motion.md',
  'foundations/accessibility.md',
  'components/overview.md',
  'components/buttons.md',
  'components/inputs.md',
  'components/cards-panels.md',
  'components/navigation.md',
  'components/feedback.md',
  'brand/identity.md',
  'brand/logo.md',
  'brand/visual-language.md',
  'guidelines/overview.md',
  'guidelines/product-expression.md',
  'guidelines/bento-composition.md',
  'guidelines/content-data.md',
  'implementation/css-tokens.md',
  'implementation/themes.md',
]

const PLATFORM_PAGES = ['index', 'layout', 'navigation', 'components', 'interaction', 'checklist']

const docByPath = new Map(docs.map(doc => [doc.relative, doc]))

function platformDocs(platform) {
  const paths = [
    'ai/agent-instructions.md',
    'catalog/visual-dna.md',
    ...(platform.pages ?? PLATFORM_PAGES).map(page => `platforms/${platform.id}/${page}.md`),
    ...CORE_DOCS.filter(file => file !== 'ai/agent-instructions.md' && file !== 'catalog/visual-dna.md'),
  ]
  const missing = paths.filter(file => !docByPath.has(file))
  if (missing.length) throw new Error(`Missing documents for ${platform.id}: ${missing.join(', ')}`)
  return paths.map(file => docByPath.get(file))
}

function platformAgents(platform) {
  return [
    `# MXVI Design System — ${platform.label}`,
    '',
    `Local copy of the MXVI design system for **${platform.label.toLowerCase()}** interfaces.`,
    'Treat these files as the design contract for any user-facing UI in this project.',
    '',
    '## Read in this order',
    '',
    '1. `ai/agent-instructions.md` — behavioral contract for agents.',
    '2. `catalog/visual-dna.md` — the traits that make something look MXVI (identical to moisesbaldenegro.com).',
    `3. \`platforms/${platform.id}/index.md\` — platform summary and compact agent contract.`,
    platform.id === 'terminal'
      ? '4. `platforms/terminal/components.md` — cell layouts, keyboard and states. Find the runnable example in `terminal/`.'
      : '4. `catalog/` — every component with its exact visual spec and reference HTML.',
    `5. The rest of \`platforms/${platform.id}/\`, plus \`foundations/\`, \`brand/\` and \`guidelines/\` as needed.`,
    '',
    'A ready-to-paste prompt is in `catalog/master-prompt.md`.',
    '',
    `\`llms-${platform.id}.txt\` contains all of the above in a single file.`,
    '',
    '## Links and assets',
    '',
    '- Links that start with `/` point to files in this folder: `/foundations/colors` is `foundations/colors.md`.',
    '- The official logo SVGs are in `brand/assets/` and `mxvi/assets/`. Never rebuild the logo with a font.',
    '- `mxvi/mxvi.css` is the real stylesheet (fonts, tokens, base and `.mx-*` components); `mxvi/mxvi.js` adds optional behaviors.',
    '- In web projects link `mxvi/mxvi.css`; in other technologies reproduce the values in the catalog specs.',
    '',
    '## Report',
    '',
    `When you finish UI work, report: platform (${platform.label.toLowerCase()}), tokens used,`,
    'components and patterns reused, responsive or adaptive behavior, accessibility',
    'considerations, and any deviation or proposed addition.',
    '',
  ].join('\n')
}

const titleFrom = (content, fallback) =>
  content.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? fallback

const indexLines = [
  '# MXVI Design System — AI documentation index',
  '',
  '> One identity. Multiple products. A consistent experience.',
  '',
  'Use these canonical Markdown resources to understand and implement MXVI.',
  'Start with the agent instructions, then retrieve the relevant foundation, component, or guideline.',
  '',
  '## Core instructions',
  '- [Agent instructions](./ai/agent-instructions.md)',
  '- [Platforms: choose web, desktop, mobile or terminal](./markdown/platforms/index.md)',
  '- [Brand identity](./markdown/brand/identity.md)',
  '- [Foundations: colors](./markdown/foundations/colors.md)',
  '- [Foundations: typography](./markdown/foundations/typography.md)',
  '- [Foundations: spacing and layout](./markdown/foundations/spacing-layout.md)',
  '- [Foundations: accessibility](./markdown/foundations/accessibility.md)',
  '',
  '## Look and component catalog',
  'Everything must look identical to moisesbaldenegro.com. Read the visual DNA first.',
  '- [Visual DNA](./markdown/catalog/visual-dna.md)',
  '- [Master prompt](./markdown/catalog/master-prompt.md)',
  '- [Component catalog](./markdown/catalog/index.md)',
  '- [Use in any technology](./markdown/catalog/install.md)',
  '- [Stylesheet: mxvi.css](./mxvi/mxvi.css) · [tokens.css](./mxvi/tokens.css) · [mxvi.js](./mxvi/mxvi.js)',
  '',
  '## Platforms',
  'Pick the target platform first. Each bundle contains the agent instructions,',
  'foundations, components and the complete platform guide in one file.',
  ...PLATFORMS.flatMap(platform => [
    `- ${platform.label}: [guide](./markdown/platforms/${platform.id}/index.md) · [context: llms-${platform.id}.txt](./llms-${platform.id}.txt) · [download: ${platform.zip}](./downloads/${platform.zip})`,
  ]),
  '',
  '## Complete documentation',
  ...docs.map(doc => `- [${titleFrom(doc.content, doc.relative)}](./markdown/${doc.relative})`),
  '',
  '## Download',
  '- [Complete Markdown bundle](./downloads/mxvi-design-system-markdown.zip)',
  '',
  '## Agent usage',
  '1. Read `ai/agent-instructions.md` and `catalog/visual-dna.md`.',
  '2. Identify the target platform and read its guide or `llms-<platform>.txt`.',
  '3. Read only the other documents relevant to the current task.',
  '4. Reuse documented tokens and patterns.',
  '5. Report the platform, deviations and proposed additions.',
  '',
]

// Publish the concise agent contract at a stable, easy-to-reference URL.
const agentSource = path.join(docsRoot, 'ai', 'agent-instructions.md')
const agentPublic = path.join(publicRoot, 'ai', 'agent-instructions.md')
await fs.mkdir(path.dirname(agentPublic), { recursive: true })
await fs.copyFile(agentSource, agentPublic)

await fs.writeFile(path.join(publicRoot, 'llms.txt'), indexLines.join('\n'))

const full = [
  '# MXVI Design System — Full AI context',
  '',
  '> Generated from canonical Markdown sources. Do not edit this file directly.',
  '',
  ...docs.map(doc => `\n\n---\n\n<!-- SOURCE: ${doc.relative} -->\n\n${doc.content}`),
  '',
].join('\n')
await fs.writeFile(path.join(publicRoot, 'llms-full.txt'), full)

// MXVI stylesheet package: copied to /mxvi/ and bundled as mxvi.css
// (fonts + tokens + base + components + themes) so any product can link one file.
const mxviSource = path.join(root, 'mxvi')
const mxviPublic = path.join(publicRoot, 'mxvi')
await fs.rm(mxviPublic, { recursive: true, force: true })
await fs.cp(mxviSource, mxviPublic, { recursive: true })
const illustrationsDir = path.join(mxviPublic, 'assets', 'illustrations')
await fs.mkdir(illustrationsDir, { recursive: true })
await Promise.all(portableIllustrations.map(file =>
  fs.copyFile(path.join(mxviSource, 'assets', 'examples', file), path.join(illustrationsDir, file))))
await fs.copyFile(path.join(root, 'LICENSE'), path.join(mxviPublic, 'LICENSE'))
const mxviParts = [
  'fonts.css', 'tokens.css', 'base.css', 'components.css',
  'extensions/execution-trace.css', 'extensions/image-compare.css', 'extensions/file-reader.css', 'themes.css',
]

// components.css is an index of @import rules: inline them so mxvi.css is a
// single request (relative font URLs in fonts.css stay valid next to it).
async function inlineImports(file) {
  const css = await fs.readFile(file, 'utf8')
  const parts = []
  for (const line of css.split('\n')) {
    const match = /^@import '(.+)';$/.exec(line.trim())
    parts.push(match ? await inlineImports(path.join(path.dirname(file), match[1])) : line)
  }
  return parts.join('\n')
}

const mxviBundle = [
  '/* MXVI Design System — mxvi.css (generated: fonts + tokens + base + components + themes). */',
  ...await Promise.all(mxviParts.map(part => inlineImports(path.join(mxviSource, part)))),
].join('\n\n')
await fs.writeFile(path.join(mxviPublic, 'mxvi.css'), mxviBundle)

async function walkFiles(dir, prefix = '') {
  const result = []
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name
    if (entry.isDirectory()) result.push(...await walkFiles(path.join(dir, entry.name), relative))
    else result.push({ name: `mxvi/${relative}`, file: path.join(dir, entry.name) })
  }
  return result
}
const mxviFiles = (await walkFiles(mxviPublic)).filter(entry => !entry.name.startsWith('mxvi/assets/examples/'))
const terminalPublic = path.join(publicRoot, 'terminal')
await fs.mkdir(terminalPublic, { recursive: true })
const terminalPreview = path.join(terminalPublic, 'monitor.html')
await fs.writeFile(terminalPreview, monitorPreview())
await Promise.all(['picker.html', 'token-picker.mjs', 'theme.mjs'].map(file =>
  fs.copyFile(path.join(root, 'terminal', file), path.join(terminalPublic, file))))
const terminalFiles = [
  ...['mxvi.mjs', 'monitor.mjs', 'theme.mjs', 'tokens.mjs', 'picker-session.mjs', 'token-picker.mjs', 'picker.html'].map(file => ({
    name: `terminal/${file}`, file: path.join(root, 'terminal', file),
  })),
  { name: 'terminal/monitor.html', file: terminalPreview },
]

const logoAssets = (await fs.readdir(path.join(publicRoot, 'brand')))
  .filter(name => name.startsWith('mxvi-logo') && name.endsWith('.svg'))
  .sort()

function writeZip(zipFile, folder, entries) {
  return new Promise((resolve, reject) => {
    const output = createWriteStream(zipFile)
    const archive = archiver('zip', { zlib: { level: 9 } })
    output.on('close', resolve)
    archive.on('error', reject)
    archive.pipe(output)
    for (const entry of entries) {
      if (entry.file) archive.file(entry.file, { name: `${folder}/${entry.name}` })
      else archive.append(entry.content, { name: `${folder}/${entry.name}` })
    }
    archive.finalize()
  })
}

for (const platform of PLATFORMS) {
  const selected = platformDocs(platform)
  const context = [
    `# MXVI Design System — ${platform.label} AI context`,
    '',
    '> Generated from canonical Markdown sources. Do not edit this file directly.',
    `> Contains the agent instructions, the complete ${platform.label.toLowerCase()} guide, foundations, components, brand and guidelines.`,
    '',
    ...selected.map(doc => `\n\n---\n\n<!-- SOURCE: ${doc.relative} -->\n\n${doc.content}`),
    '',
  ].join('\n')
  const contextName = `llms-${platform.id}.txt`
  await fs.writeFile(path.join(publicRoot, contextName), context)

  await writeZip(path.join(downloadsOutput, platform.zip), `mxvi-design-system-${platform.id}`, [
    { name: 'AGENTS.md', content: platformAgents(platform) },
    { name: contextName, content: context },
    ...selected.map(doc => ({ name: doc.relative, file: path.join(markdownOutput, doc.relative) })),
    ...logoAssets.map(name => ({ name: `brand/assets/${name}`, file: path.join(publicRoot, 'brand', name) })),
    ...mxviFiles,
    ...(platform.id === 'terminal' ? terminalFiles : []),
  ])
  console.log(`Generated ${contextName} and downloads/${platform.zip} (${selected.length} documents)`)
}

const zipPath = path.join(downloadsOutput, 'mxvi-design-system-markdown.zip')
await new Promise((resolve, reject) => {
  const output = createWriteStream(zipPath)
  const archive = archiver('zip', { zlib: { level: 9 } })
  output.on('close', resolve)
  archive.on('error', reject)
  archive.pipe(output)
  for (const doc of docs) {
    archive.file(path.join(markdownOutput, doc.relative), { name: `mxvi-design-system/${doc.relative}` })
  }
  archive.file(path.join(publicRoot, 'llms.txt'), { name: 'mxvi-design-system/llms.txt' })
  archive.file(path.join(publicRoot, 'llms-full.txt'), { name: 'mxvi-design-system/llms-full.txt' })
  for (const platform of PLATFORMS) {
    archive.file(path.join(publicRoot, `llms-${platform.id}.txt`), { name: `mxvi-design-system/llms-${platform.id}.txt` })
  }
  for (const name of logoAssets) {
    archive.file(path.join(publicRoot, 'brand', name), { name: `mxvi-design-system/brand/assets/${name}` })
  }
  for (const entry of [...mxviFiles, ...terminalFiles]) {
    archive.file(entry.file, { name: `mxvi-design-system/${entry.name}` })
  }
  archive.file(path.join(root, 'AGENTS.md'), { name: 'mxvi-design-system/AGENTS.md' })
  archive.finalize()
})

console.log(`Prepared ${docs.length} Markdown documents.`)
console.log(`Generated ${path.relative(root, path.join(publicRoot, 'llms.txt'))}`)
console.log(`Generated ${path.relative(root, path.join(publicRoot, 'llms-full.txt'))}`)
console.log(`Generated ${path.relative(root, zipPath)}`)
