import { readFile } from 'node:fs/promises'
import { stdin, stdout, stderr, env } from 'node:process'
import { parseArgs } from 'node:util'
import { pickToken } from './picker-session.mjs'
import { colorProfile, terminalTheme } from './theme.mjs'
import { filterTokens, readTokens, tokenRow } from './token-picker.mjs'

const usage = `MXVI Terminal / Tokens

Uso: node terminal/tokens.mjs [list|pick] [consulta] [opciones]

  list            Lista coincidencias (predeterminado).
  pick            Selecciona un token en una TTY con soporte VT.
  --json          Devuelve una lista (list) o un objeto (pick).
  --color <modo>  auto, truecolor, 256, 16 o none.
  --ascii         Usa bordes ASCII (pick).
  --help          Muestra esta ayuda.`

async function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: 'boolean' },
      json: { type: 'boolean' },
      ascii: { type: 'boolean' },
      color: { type: 'string', default: 'auto' },
    },
  })
  if (values.help) return stdout.write(usage + '\n')
  const [command = 'list', query = ''] = positionals
  if (positionals.length > 2 || !['list', 'pick'].includes(command)) throw new Error('Usa list o pick.')
  if (!['auto', 'truecolor', '256', '16', 'none'].includes(values.color)) throw new Error('Perfil de color desconocido.')
  if (command === 'list' && values.ascii) throw new Error('--ascii solo es valido con pick.')
  if (command === 'pick' && (!stdin.isTTY || !stdout.isTTY || env.TERM === 'dumb')) {
    throw new Error('pick necesita una terminal interactiva con soporte VT. Usa list o list --json.')
  }

  const css = await readFile(new URL('../mxvi/tokens.css', import.meta.url), 'utf8')
  const tokens = readTokens(css)
  if (!tokens.length) throw new Error('No hay declaraciones en mxvi/tokens.css.')
  const profile = colorProfile({ requested: values.color, env, output: stdout })
  const theme = terminalTheme(profile)

  if (command === 'pick') {
    const printableQuery = query.replace(/[^ -~]/g, '').slice(0, 120)
    const { code, selected } = await pickToken({
      tokens, query: printableQuery, ascii: values.ascii, theme, input: stdin, output: stdout,
    })
    process.exitCode = code
    if (selected) stdout.write((values.json ? JSON.stringify(selected) : tokenRow(selected)) + '\n')
    return
  }

  const matches = filterTokens(tokens, query)
  if (values.json) return stdout.write(JSON.stringify(matches) + '\n')
  if (!matches.length) return
  const width = Math.max(...matches.map(token => token.name.length))
  stdout.write(matches.map(token => tokenRow(token, { width, theme })).join('\n') + '\n')
}

try {
  await main()
} catch (error) {
  stderr.write(`MXVI: ${error.message}\nConsulta --help.\n`)
  process.exitCode = 2
}
