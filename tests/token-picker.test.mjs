import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { EventEmitter } from 'node:events'
import { PassThrough } from 'node:stream'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { pickToken } from '../terminal/picker-session.mjs'
import { filterTokens, pickerFrame, readTokens, tokenRow } from '../terminal/token-picker.mjs'
import { terminalTheme } from '../terminal/theme.mjs'

const program = fileURLToPath(new URL('../terminal/tokens.mjs', import.meta.url))
const stylesheet = await readFile(new URL('../mxvi/tokens.css', import.meta.url), 'utf8')
const tokens = readTokens(stylesheet)
const theme = terminalTheme('none')

test('la CLI filtra los tokens reales y devuelve texto o JSON apto para tuberías', () => {
  const run = (...args) => execFileSync(process.execPath, [program, ...args], { encoding: 'utf8', timeout: 3000 })
  const accent = { name: '--color-accent', value: '#B37AC2' }
  assert.equal(run('list', 'ACCENT #b37ac2'), tokenRow(accent) + '\n')
  assert.deepEqual(JSON.parse(run('list', '#b37ac2 accent', '--color', 'truecolor', '--json')), [accent])
  assert.equal(run('list', 'sin-coincidencias'), '')
  assert.equal(run('list', 'sin-coincidencias', '--json'), '[]\n')
  const refused = spawnSync(process.execPath, [program, 'pick'], { encoding: 'utf8', timeout: 3000 })
  assert.equal(refused.status, 2)
  assert.equal(refused.stdout, '')
  assert.match(refused.stderr, /TTY|terminal interactiva/)
})

test('el selector encaja por celdas, mantiene visible el foco y tiene estado vacío', () => {
  const selected = tokens.length - 1
  for (const [width, height] of [[32, 11], [48, 14], [72, 11], [99, 22]]) {
    const input = { tokens, query: '', selected, width, height, theme, ascii: true }
    const frame = pickerFrame(input)
    assert.ok(frame.length <= height)
    assert.ok(frame.every(line => line.length <= width))
    assert.ok(frame.some(line => line.startsWith('> ')))
    assert.match(frame[0], new RegExp(`${tokens.length}/${tokens.length}`))
    assert.ok(pickerFrame({ ...input, query: 'sin-coincidencias', selected: 0 }).includes('Sin coincidencias'))
    const colored = pickerFrame({ ...input, theme: terminalTheme('truecolor'), ascii: false })
    assert.ok(colored.some(line => line.includes('\x1b[38;2;179;122;194m>')))
  }
  assert.deepEqual(pickerFrame({ tokens, width: 31, height: 10 }), ['Esc: salir | Amplia la vista'])
})

function startSession(query = '') {
  const input = new PassThrough()
  const output = new EventEmitter()
  const signals = new EventEmitter()
  const chunks = []
  const modes = []
  input.isRaw = false
  input.setRawMode = value => { modes.push(value) }
  output.columns = 80
  output.rows = 18
  output.write = chunk => { chunks.push(chunk) }
  const result = pickToken({ tokens, query, ascii: true, theme, input, output, signals })
  return { input, output, signals, result, chunks, modes }
}

test('la TUI navega, conserva el foco al redimensionar y restaura antes de devolver el token', async () => {
  const { input, output, signals, result, chunks, modes } = startSession()
  input.write('accent')
  input.write('\x1b[B')
  const expected = filterTokens(tokens, 'accent')[1]
  output.columns = 25
  output.emit('resize')
  assert.match(chunks.at(-1), /Esc: salir/)
  input.write('\r') // The focus is hidden in the minimum mode.
  output.columns = 39
  output.emit('resize')
  assert.match(chunks.at(-1), /> --color-accent-hover/)
  input.write('\r')
  assert.deepEqual(await result, { code: 0, selected: expected })
  assert.deepEqual(modes, [true, false])
  assert.match(chunks[0], /\x1b\[\?1049h\x1b\[\?25l/)
  assert.match(chunks.at(-1), /\x1b\[\?25h\x1b\[\?1049l/)
  assert.equal(output.listenerCount('resize'), 0)
  assert.equal(signals.listenerCount('SIGINT'), 0)
  assert.equal(input.listenerCount('keypress'), 0)
})

test('la TUI recupera la vista tras un filtro vacío y restaura al cancelar o recibir SIGTERM', async () => {
  const cancelled = startSession('sin-coincidencias')
  cancelled.input.write('\r')
  cancelled.input.write('\x15') // Ctrl+U
  assert.match(cancelled.chunks.at(-1), /> --color-background/)
  cancelled.input.emit('keypress', undefined, { name: 'escape' })
  assert.deepEqual(await cancelled.result, { code: 1 })
  assert.deepEqual(cancelled.modes, [true, false])

  const terminated = startSession()
  terminated.signals.emit('SIGTERM')
  assert.deepEqual(await terminated.result, { code: 143 })
  assert.match(terminated.chunks.at(-1), /\x1b\[\?1049l/)
})
