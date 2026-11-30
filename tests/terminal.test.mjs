import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { readFile } from 'node:fs/promises'
import { metrics, monitorFrame } from '../terminal/monitor.mjs'
import { colorProfile, palette, terminalTheme } from '../terminal/theme.mjs'
import { monitorPreview } from '../terminal/preview.mjs'

const cli = fileURLToPath(new URL('../terminal/mxvi.mjs', import.meta.url))
const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', timeout: 4000 })
const data = { cpu: 25, memory: 100, memoryUsedBytes: 16 * 1024 ** 3, memoryTotalBytes: 16 * 1024 ** 3, cores: 12, uptimeSeconds: 3636 }

test('automatic terminal colors respect capabilities, opt-out and explicit preference', () => {
  const tty = (depth, isTTY = true) => ({ isTTY, getColorDepth: () => depth })
  assert.equal(colorProfile({ env: {}, output: tty(24) }), 'truecolor')
  assert.equal(colorProfile({ env: { TERM: 'xterm-256color' }, output: tty(4) }), '256')
  assert.equal(colorProfile({ env: {}, output: tty(4) }), '16')
  assert.equal(colorProfile({ env: {}, output: tty(1) }), 'none')
  assert.equal(colorProfile({ env: { COLORTERM: 'truecolor' }, output: tty(24, false) }), 'none')
  assert.equal(colorProfile({ env: { TERM: 'dumb' }, output: tty(24) }), 'none')
  assert.equal(colorProfile({ env: { NO_COLOR: '1' }, output: tty(24) }), 'none')
  assert.equal(colorProfile({ requested: '16', env: { NO_COLOR: '1' }, output: tty(24) }), '16')
  assert.equal(terminalTheme('truecolor').paint('accent', '>'), '\x1b[38;2;179;122;194m>\x1b[39m')
  assert.equal(terminalTheme('256').paint('accent', '>'), '\x1b[38;5;139m>\x1b[39m')
  assert.equal(terminalTheme('16').background(), '\x1b[49m')
  assert.equal(terminalTheme('16').paint('text', 'MXVI'), '\x1b[39mMXVI\x1b[39m')
  assert.equal(terminalTheme('none').paint('accent', '>'), '>')
})

test('terminal TrueColor roles follow the canonical MXVI palette', async () => {
  const css = await readFile(new URL('../mxvi/tokens.css', import.meta.url), 'utf8')
  for (const [role, token] of [
    ['background', 'background'], ['surface', 'surface'], ['text', 'text'],
    ['secondary', 'text-secondary'], ['accent', 'accent'],
  ]) {
    assert.match(css, new RegExp(`--color-${token}: #${palette[role][0]};`, 'i'))
  }
})

test('CPU derives from sample deltas and reports invalid intervals as unavailable', () => {
  const previous = { cpu: { idle: 100, total: 200 }, cores: 2 }
  const current = { cpu: { idle: 175, total: 300 }, cores: 2, free: 20, memory: 100, uptime: 7.5 }
  assert.deepEqual(metrics(previous, current), {
    cpu: 25, memory: 80, memoryUsedBytes: 80, memoryTotalBytes: 100, cores: 2, uptimeSeconds: 7,
  })
  assert.equal(metrics(current, current).cpu, null)
  assert.equal(metrics(previous, { ...current, cores: 3 }).cpu, null)
})

test('terminal geometry retains the selection and values across variants', () => {
  const options = { data, selected: 'memory', history: Array(6).fill(100), paused: true, height: 14, theme: terminalTheme('none') }
  for (const [width, ascii] of [[32, true], [69, false], [70, false], [100, true]]) {
    const rows = monitorFrame({ ...options, width, ascii })
    const frame = rows.join('\n')
    assert.match(frame, /> MEMORIA\s+100%/)
    assert.match(frame, /MEMORIA \/ 100%/)
    assert.match(frame, /PAUSA/)
    assert.match(frame, /q: salir/)
    assert.match(frame, ascii ? /#{3}/ : /■{3}/)
    assert.ok(rows.every(row => row.length < width))
    assert.ok(rows.length <= options.height)
  }
  assert.match(monitorFrame({ ...options, width: 31, ascii: true }).join(), /Amplia/)
  assert.equal(monitorFrame({ ...options, width: 8, ascii: true })[0], 'q: salir')
  assert.match(monitorFrame({ ...options, width: 90, height: 13, ascii: false }).join(), /Amplia/)
  assert.match(monitorPreview(), /class="accent">&gt;<\/span>/)
})

test('CLI reports real data in stdout and sends usage errors to stderr', () => {
  const result = run('status', '--json', '--color', 'truecolor')
  assert.equal(result.status, 0, result.stderr)
  const output = JSON.parse(result.stdout)
  assert.ok(output.cpu === null || output.cpu >= 0 && output.cpu <= 100)
  assert.ok(output.memory === null || output.memory >= 0 && output.memory <= 100)
  assert.ok(output.memoryUsedBytes <= output.memoryTotalBytes)
  assert.equal(result.stderr, '')
  assert.match(run('status').stdout, /MXVI \/ SISTEMA/)
  assert.match(run('--help').stdout, /watch/)
  const noTty = run('watch')
  assert.equal(noTty.status, 2)
  assert.equal(noTty.stdout, '')
  assert.match(noTty.stderr, /terminal interactiva/)
  assert.equal(run('status', '--color', 'invalid').status, 2)
})
