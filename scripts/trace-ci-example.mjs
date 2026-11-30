import { readFile, writeFile } from 'node:fs/promises'

const snapshotPath = new URL('../tests/fixtures/gitlab-ci-jobs.json', import.meta.url)
const docsPath = new URL('../docs/catalog/organisms/execution-trace.md', import.meta.url)
const project = 'https://gitlab.com/api/v4/projects/278964'
const pipelineId = 3129833058
const jobIds = [18470870647, 18470870648, 18470870649, 18470870840, 18470870957]
const states = { success: 'Completado', failed: 'Fallido' }

async function refreshSnapshot() {
  const selected = new Map()
  let page = '1'
  while (page && selected.size < jobIds.length) {
    const source = `${project}/pipelines/${pipelineId}/jobs?per_page=100&page=${page}`
    const response = await fetch(source, { signal: AbortSignal.timeout(15_000) })
    if (!response.ok) throw new Error(`${source}: HTTP ${response.status}`)
    for (const { id, name, status, started_at, finished_at } of await response.json()) {
      if (jobIds.includes(id)) selected.set(id, { id, name, status, started_at, finished_at })
    }
    page = response.headers.get('x-next-page')
  }
  const jobs = jobIds.map(id => {
    const job = selected.get(id)
    if (!job?.started_at || !job.finished_at || !Object.hasOwn(states, job.status)) {
      throw new Error(`El job ${id} no coincide con la muestra de CI`)
    }
    return job
  })
  await writeFile(snapshotPath, JSON.stringify(jobs, null, 2) + '\n')
}

const seconds = milliseconds => `${(milliseconds / 1000).toFixed(3)} s`
const percent = (milliseconds, domain) => `${(100 * milliseconds / domain).toFixed(6)}%`
const escapeText = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

function render(jobs) {
  const intervals = jobs.map(job => ({
    ...job,
    start: Date.parse(job.started_at),
    end: Date.parse(job.finished_at),
  })).sort((a, b) => a.start - b.start)
  const origin = intervals[0].start
  const domain = Math.max(...intervals.map(job => job.end)) - origin
  const rows = intervals.map(job => {
    const start = job.start - origin
    const end = job.end - origin
    const duration = end - start
    return `  <details name="gitlab-ci-trace">
    <summary>
      <span class="mx-execution-trace__label">${escapeText(job.name)}</span>
      <span class="mx-execution-trace__track" style="--mx-trace-start: ${percent(start, domain)}; --mx-trace-length: ${percent(duration, domain)}" aria-hidden="true"></span>
      <span class="mx-execution-trace__duration">${seconds(duration)}</span>
    </summary>
    <dl class="mx-execution-trace__detail">
      <dt>Intervalo</dt><dd>De ${seconds(start)} a ${seconds(end)}</dd>
      <dt>Estado</dt><dd>${states[job.status]}</dd>
    </dl>
  </details>`
  })
  return `<section class="mx-card mx-execution-trace" aria-labelledby="trace-title">
  <header class="mx-execution-trace__header">
    <h2 id="trace-title">GitLab CI · #${pipelineId}</h2>
    <p class="mx-execution-trace__meta">${intervals.length} pasos · ${seconds(domain)}</p>
  </header>
  <div class="mx-execution-trace__axis" aria-hidden="true">
    <div class="mx-execution-trace__scale"><span>0 s</span><span>${seconds(domain / 2)}</span><span>${seconds(domain)}</span></div>
  </div>
${rows.join('\n')}
</section>`
}

const mode = process.argv[2]
if (mode === '--refresh') await refreshSnapshot()
const html = render(JSON.parse(await readFile(snapshotPath, 'utf8')))
if (mode === '--write' || mode === '--refresh') {
  const docs = (await readFile(docsPath, 'utf8')).replaceAll('\r\n', '\n')
  const preview = /^```html preview\n[\s\S]*?^```$/m
  if (!preview.test(docs)) throw new Error('No se encontró la vista previa de la traza')
  await writeFile(docsPath, docs.replace(preview, () => '```html preview\n' + html + '\n```'))
} else {
  console.log(html)
}
