import { monitorFrame } from './monitor.mjs'
import { palette } from './theme.mjs'

const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replace(/[─│┼■·]/gu, glyph => `<span class="cell">${glyph}</span>`)

export function monitorPreview() {
  const theme = {
    paint: (role, value) => `<span class="${role}">${escape(value)}</span>`,
  }
  const data = { cpu: 28, memory: 63, memoryUsedBytes: 10 * 1024 ** 3, memoryTotalBytes: 16 * 1024 ** 3, cores: 12, uptimeSeconds: 12240 }
  const sample = { data, selected: 'cpu', history: [19, 32, 47, 34, 28], paused: false, height: 24, theme }
  const wide = monitorFrame({ ...sample, width: 74, ascii: false }).join('\n')
  const compact = monitorFrame({ ...sample, width: 38, ascii: true }).join('\n')
  const colors = Object.entries(palette).map(([role, [hex]]) => `.${role} { color: #${hex}; }`).join('\n')
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Monitor local MXVI</title>
<style>
@font-face { font-family: Geist Mono; src: url(../mxvi/fonts/GeistMono-Variable.woff2) format('woff2'); }
* { box-sizing: border-box; }
html { color-scheme: dark; background: #${palette.background[0]}; }
body { margin: 0; padding: 14px; }
pre { color: #${palette.text[0]}; font: .875rem/1.45 Geist Mono, monospace; margin: 0; padding-block: 7px; overflow-x: auto; }
.cell { display: inline-block; width: 1ch; text-align: center; }
${colors}
.wide { display: none; }
@media (min-width: 650px) {
  .wide { display: block; }
  .compact { display: none; }
}
@media (forced-colors: active) {
  .accent { color: Highlight; }
}
</style>
</head>
<body>
<pre class="wide" tabindex="0" aria-label="Captura Unicode de ejemplo">${wide}</pre>
<pre class="compact" tabindex="0" aria-label="Captura ASCII de ejemplo">${compact}</pre>
</body>
</html>
`
}
