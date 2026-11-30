// MXVI's CSS contains one declaration per line. Keep names and display values
// in printable ASCII so each character occupies one terminal cell.
export function readTokens(css) {
  return [...css.matchAll(/^[ \t]*(--[a-z\d-]+):[ \t]*([^;\r\n]+);/gm)].map(([, name, raw]) => ({
    name, value: raw.trim().replace(/[^ -~]/g, '?'),
  }))
}

export function filterTokens(tokens, query) {
  const words = query.toLowerCase().trim().split(/\s+/)
  return tokens.filter(({ name, value }) => {
    const searchable = (name + ' ' + value).toLowerCase()
    return words.every(word => searchable.includes(word))
  })
}

export function tokenRow(token, { width = token.name.length, theme } = {}) {
  const name = token.name.padEnd(width)
  return theme ? theme.paint('secondary', name) + '  ' + theme.paint('text', token.value)
    : name + '  ' + token.value
}

export function updatePicker({ query, selected }, text, key, tokens) {
  if (key.ctrl || key.meta) {
    return key.ctrl && key.name === 'u' ? { query: '', selected: 0 } : { query, selected }
  }
  if (key.name === 'backspace') return { query: query.slice(0, -1), selected: 0 }
  if (key.name === 'up' || key.name === 'down') {
    const count = filterTokens(tokens, query).length
    const offset = key.name === 'up' ? -1 : 1
    return { query, selected: Math.max(0, Math.min(selected + offset, count - 1)) }
  }
  if (text && /^[ -~]+$/.test(text)) return { query: (query + text).slice(0, 120), selected: 0 }
  return { query, selected }
}

export function pickerFrame({ tokens, query, selected, width, height, theme, ascii = false }) {
  if (width < 32 || height < 11) return ['Esc: salir | Amplia la vista'.slice(0, width)]

  const matches = filterTokens(tokens, query)
  const active = matches[selected]
  const wide = width >= 72
  const horizontal = ascii ? '-' : '─'
  const vertical = ascii ? '|' : '│'
  const { paint } = theme
  const divider = paint('border', horizontal.repeat(width))
  const rail = wide ? Math.floor(width / 2) - 1 : width
  const detailWidth = wide ? width - rail - 3 : width
  const wrap = text => Array.from({ length: Math.ceil(text.length / detailWidth) }, (_, index) =>
    text.slice(index * detailWidth, (index + 1) * detailWidth))
  const detail = active ? [
    ['secondary', 'VALOR'], ...wrap(active.name).map(line => ['secondary', line]),
    ...wrap(active.value).map(line => ['text', line]),
  ] : []

  const room = height - (wide ? 6 : 7)
  const shownDetail = detail.slice(0, wide ? room : room - 1)
  if (shownDetail.length < detail.length) shownDetail[shownDetail.length - 1] = ['secondary', 'Enter: ver valor completo']
  const rows = wide ? room : room - shownDetail.length
  const first = Math.max(0, selected - rows + 1)
  const results = matches.slice(first, first + rows)
  const visible = results.length ? results : [null]
  const content = visible.map((token, index) => {
    if (!token) return paint('secondary', 'Sin coincidencias')
    const label = token.name.length > rail - 2 ? token.name.slice(0, rail - 5) + '...' : token.name
    const padded = wide ? label.padEnd(rail - 2) : label
    const current = token === active
    const line = (current ? paint('accent', '>') : ' ') + ' ' + paint('text', padded)
    return wide ? line + ' ' + paint('border', vertical) + (shownDetail[index] ? ' ' + paint(...shownDetail[index]) : '') : line
  })
  if (wide && active) {
    for (const line of shownDetail.slice(content.length)) {
      content.push(' '.repeat(rail + 1) + paint('border', vertical) + ' ' + paint(...line))
    }
  }

  const count = active ? `${selected + 1}/${matches.length}` : '0 resultados'
  const header = paint('text', 'MXVI / TOKENS') + '  ' + paint('secondary', count)
  const input = paint('secondary', 'Buscar: ') + paint('text', query.slice(-(width - 9))) + paint('accent', '_')
  return [
    header, divider, input,
    ...content,
    ...(!wide && active ? [divider, ...shownDetail.map(line => paint(...line))] : []),
    divider,
    paint('secondary', 'Flechas: mover  Enter: elegir'),
    paint('secondary', 'Ctrl+U: limpiar  Esc: salir'),
  ]
}
