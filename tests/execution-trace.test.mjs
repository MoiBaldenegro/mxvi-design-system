import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { domain, html, jobs, origin } from './execution-trace-example.mjs'

test('la vista previa se reproduce localmente a partir del registro de CI', () => {
  const script = fileURLToPath(new URL('../scripts/trace-ci-example.mjs', import.meta.url))
  const generated = execFileSync(process.execPath, [script], { encoding: 'utf8' })
  assert.equal(html, generated.trimEnd() + '\n')
  assert.equal(domain, 566_121)
  assert.ok(Math.max(...jobs.slice(0, 4).map(job => job.start)) < Math.min(...jobs.slice(0, 4).map(job => job.end)))
  assert.ok(jobs.at(-1).start > jobs[3].end)
})

test('cada barra usa el mismo origen y escala temporal', () => {
  const bars = [...html.matchAll(/--mx-trace-start: ([\d.]+)%; --mx-trace-length: ([\d.]+)%/g)]
  assert.equal(bars.length, jobs.length)
  for (const [index, [, start, length]] of bars.entries()) {
    const job = jobs[index]
    const elapsedStart = Number(start) * domain / 100
    const elapsedEnd = (Number(start) + Number(length)) * domain / 100
    assert.ok(Math.abs(elapsedStart - (job.start - origin)) < 0.01, job.name)
    assert.ok(Math.abs(elapsedEnd - (job.end - origin)) < 0.01, job.name)
  }
})
