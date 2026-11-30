import { readFile } from 'node:fs/promises'

const docs = await readFile(new URL('../docs/catalog/organisms/execution-trace.md', import.meta.url), 'utf8')
export const html = /^```html preview\n([\s\S]*?)^```$/m.exec(docs.replaceAll('\r\n', '\n'))?.[1]

const snapshot = await readFile(new URL('./fixtures/gitlab-ci-jobs.json', import.meta.url), 'utf8')
export const jobs = JSON.parse(snapshot).map(job => ({
  ...job,
  start: Date.parse(job.started_at),
  end: Date.parse(job.finished_at),
})).sort((a, b) => a.start - b.start)
export const origin = jobs[0].start
export const domain = Math.max(...jobs.map(job => job.end)) - origin
