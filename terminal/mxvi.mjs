import { parseArgs } from 'node:util'
import { emitKeypressEvents } from 'node:readline'
import { setTimeout as delay } from 'node:timers/promises'
import { stdin, stdout, stderr, env } from 'node:process'
import { colorProfile, terminalTheme } from './theme.mjs'
import { metricIds, metrics, monitorFrame, report, systemSample } from './monitor.mjs'

const usage = `MXVI Terminal / Monitor local

Uso: node terminal/mxvi.mjs [status|watch] [opciones]

  status           Lee CPU y memoria y termina (predeterminado).
  watch            Abre el monitor interactivo en una TTY.
  --json           Emite JSON para scripts (status).
  --color <modo>   auto, truecolor, 256, 16 o none.
  --ascii          Usa glifos ASCII en watch.
  --static         Inicia watch en pausa para medir con r.
  --help           Muestra esta ayuda.`

function watch({ ascii, paused, theme }) {
  let selected = 0
  let previous = systemSample()
  let data = metrics(previous, previous)
  const history = Object.fromEntries(metricIds.map(id => [id, []]))
  let timer
  let stopped = false
  const start = '\x1b[?1049h\x1b[?25l'
  const end = '\x1b[0m\x1b[?25h\x1b[?1049l'

  function render() {
    const id = metricIds[selected]
    // Leave the last column free to avoid autowrap when the terminal resizes.
    const lines = monitorFrame({
      data, selected: id, history: history[id], paused, ascii, theme,
      width: (stdout.columns || 80) - 1, height: stdout.rows || 24,
    })
    stdout.write(theme.background() + '\x1b[H' + lines.join('\x1b[K\r\n') + '\x1b[J')
  }

  function sample() {
    const current = systemSample()
    data = metrics(previous, current)
    previous = current
    for (const id of metricIds) {
      history[id].push(data[id])
      if (history[id].length > 6) history[id].shift()
    }
    render()
  }

  function schedule() {
    clearInterval(timer)
    if (!paused) timer = setInterval(sample, 1000)
  }

  function close() {
    if (stopped) return
    stopped = true
    clearInterval(timer)
    stdout.off('resize', render)
    stdin.off('keypress', onKey)
    stdin.off('end', close)
    stdin.setRawMode(false)
    stdin.pause()
    stdout.write(end)
    process.off('SIGINT', close)
    process.off('SIGTERM', close)
    process.off('exit', close)
  }

  function onKey(_text, key) {
    if (key.name === 'escape' || (key.ctrl && key.name === 'c')) return close()
    if (key.ctrl || key.meta) return
    switch (key.name) {
      case 'q': return close()
      case 'up':
      case 'k': selected = Math.max(0, selected - 1); break
      case 'down':
      case 'j': selected = Math.min(metricIds.length - 1, selected + 1); break
      case 'space':
        paused = !paused
        if (!paused) previous = systemSample()
        schedule()
        break
      case 'r': return sample()
      default: return
    }
    render()
  }

  emitKeypressEvents(stdin)
  stdin.setRawMode(true)
  process.on('exit', close)
  process.on('SIGTERM', close)
  process.on('SIGINT', close)
  stdin.on('end', close)
  stdin.on('keypress', onKey)
  stdout.on('resize', render)
  stdout.write(start)
  render()
  schedule()
}

async function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: 'boolean' },
      json: { type: 'boolean' },
      ascii: { type: 'boolean' },
      static: { type: 'boolean' },
      color: { type: 'string', default: 'auto' },
    },
  })
  if (values.help) return stdout.write(usage + '\n')
  const [command = 'status'] = positionals
  if (positionals.length > 1 || !['status', 'watch'].includes(command)) throw new Error('Usa status o watch.')
  if (!['auto', 'truecolor', '256', '16', 'none'].includes(values.color)) throw new Error('Perfil de color desconocido.')
  if (command === 'watch') {
    if (values.json) throw new Error('--json solo es valido con status.')
    if (!stdin.isTTY || !stdout.isTTY || env.TERM === 'dumb') {
      throw new Error('watch necesita una terminal interactiva con soporte VT. Usa status o status --json.')
    }
    const profile = colorProfile({ requested: values.color, env, output: stdout })
    return watch({ ascii: values.ascii, paused: values.static, theme: terminalTheme(profile) })
  }

  if (values.ascii || values.static) throw new Error('--ascii y --static solo son validos con watch.')
  const previous = systemSample()
  await delay(200)
  const data = metrics(previous, systemSample())
  const profile = colorProfile({ requested: values.color, env, output: stdout })
  const output = values.json ? JSON.stringify(data) : terminalTheme(profile).paint('text', report(data))
  stdout.write(output + '\n')
}

try {
  await main()
} catch (error) {
  stderr.write(`MXVI: ${error.message}\nConsulta --help.\n`)
  process.exitCode = 2
}
