import os from 'node:os'
import { meter } from './theme.mjs'

export function systemSample() {
  const cores = os.cpus()
  const cpu = cores.reduce((sum, core) => {
    const total = Object.values(core.times).reduce((time, value) => time + value, 0)
    return { idle: sum.idle + core.times.idle, total: sum.total + total }
  }, { idle: 0, total: 0 })
  return { cpu, cores: cores.length, free: os.freemem(), memory: os.totalmem(), uptime: os.uptime() }
}

export function metrics(previous, current) {
  const total = current.cpu.total - previous.cpu.total
  const idle = current.cpu.idle - previous.cpu.idle
  const available = total > 0 && idle >= 0 && idle <= total && previous.cores === current.cores
  return {
    cpu: available ? Math.round(100 * (total - idle) / total) : null,
    memory: current.memory ? Math.round(100 * (current.memory - current.free) / current.memory) : null,
    memoryUsedBytes: current.memory - current.free,
    memoryTotalBytes: current.memory,
    cores: current.cores,
    uptimeSeconds: Math.floor(current.uptime),
  }
}

export const metricIds = ['cpu', 'memory']
const labels = { cpu: 'CPU', memory: 'MEMORIA' }
const percent = value => value === null ? 'N/D' : `${value}%`
const gib = value => (value / 1024 ** 3).toFixed(1) + ' GiB'
const duration = seconds => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor(seconds / 60) % 60
  return `${hours}h ${minutes}m`
}

function detail(id, data) {
  if (id === 'cpu') return [`CPU / ${percent(data.cpu)}`, `${data.cores} hilos logicos`, 'Carga por intervalo local']
  return [`MEMORIA / ${percent(data.memory)}`, `En uso  ${gib(data.memoryUsedBytes)}`, `Total   ${gib(data.memoryTotalBytes)}`]
}

export function monitorFrame({ data, selected, history, paused, width, height, ascii, theme }) {
  if (width < 32 || height < 14) return [`q: salir ${ascii ? '|' : '·'} Amplia la vista`.slice(0, width)]
  const wide = width >= 70
  const inner = Math.min(width - 2, 86)
  const rail = wide ? Math.floor(inner / 2) - 2 : inner
  const detailWidth = wide ? inner - rail - 4 : rail
  const meterWidth = Math.min(16, rail - 18)
  const [horizontal, vertical, junction] = ascii ? ['-', '|', '+'] : ['─', '│', '┼']
  const { paint } = theme
  const divider = paint('border', horizontal.repeat(inner))
  const historySize = Math.min(6, Math.floor((detailWidth - 5) / 5))
  const recent = history.slice(-historySize).map(value => percent(value).padStart(4)).join(' ')
  const historyLine = recent ? 'Hist. ' + recent.trimStart() : 'Sin muestras'
  const detailLines = [...detail(selected, data), historyLine || 'Sin muestras']
  const rows = metricIds.map(id => {
    const value = data[id]
    const active = id === selected
    const marker = active ? paint('accent', '>') : ' '
    const label = labels[id].padEnd(8)
    const bar = value === null ? ' '.repeat(meterWidth) : meter(value, meterWidth, ascii)
    const summary = label + percent(value).padStart(4) + '  ' + bar
    return { summary: '  ' + summary, marker, role: 'text' }
  })
  const left = [
    { summary: 'RECURSOS', role: 'secondary' },
    ...rows,
    { summary: `Activo  ${duration(data.uptimeSeconds)}`, role: 'secondary' },
  ]
  const content = wide
    ? left.map(({ summary, marker, role }, i) => {
      const padded = summary.padEnd(rail)
      const line = marker ? marker + paint(role, padded.slice(1)) : paint(role, padded)
      return line + ' ' + paint('border', vertical) + '  ' + paint('text', detailLines[i])
    })
    : [
      ...left.map(({ summary, marker, role }) => marker ? marker + paint(role, summary.slice(1)) : paint(role, summary)),
      divider,
      ...detailLines.map(line => paint('text', line)),
    ]
  const header = paint('text', 'MXVI / SISTEMA') + '  ' + paint('secondary', paused ? 'PAUSA' : 'EN VIVO')
  const keys = wide ? 'j/k o Flechas: mover  Espacio: pausa  r: medir  q: salir'
    : ['j/k: mover  Espacio: pausa', 'r: medir    q: salir']
  const seam = wide ? paint('border', horizontal.repeat(rail + 1) + junction + horizontal.repeat(inner - rail - 2)) : divider
  return [header, seam, ...content, divider, ...[keys].flat().map(line => paint('secondary', line))]
}

export function report(data) {
  return [
    'MXVI / SISTEMA',
    `CPU      ${percent(data.cpu)}  (${data.cores} hilos logicos)`,
    `MEMORIA  ${percent(data.memory)}  (${gib(data.memoryUsedBytes)} / ${gib(data.memoryTotalBytes)})`,
    `ACTIVO   ${duration(data.uptimeSeconds)}`,
  ].join('\n')
}
