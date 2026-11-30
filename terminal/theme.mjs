export const palette = {
  background: ['070716', 232, 49],
  surface: ['101018', 233, 49],
  border: ['2c2c39', 236, 90],
  text: ['ffffff', 231, 39],
  secondary: ['b8b8c5', 250, 39],
  accent: ['b37ac2', 139, 95],
}

export function colorProfile({ requested = 'auto', env, output }) {
  if (requested !== 'auto') return requested
  if (env.NO_COLOR || env.TERM === 'dumb' || !output.isTTY) return 'none'
  if (/^(truecolor|24bit)$/i.test(env.COLORTERM ?? '')) return 'truecolor'
  const depth = output.getColorDepth?.() ?? 1
  if (depth >= 24) return 'truecolor'
  if (depth >= 8 || /256color/i.test(env.TERM ?? '')) return '256'
  return depth >= 4 ? '16' : 'none'
}

const sgr = value => `\x1b[${value}m`

function colorCode(role, profile, background = false) {
  const [hex, index, ansi] = palette[role]
  const channel = background ? 48 : 38
  if (profile === '16') return ansi
  if (profile === '256') return `${channel};5;${index}`
  const rgb = hex.match(/../g).map(pair => Number.parseInt(pair, 16))
  return `${channel};2;${rgb.join(';')}`
}

export function terminalTheme(profile) {
  return {
    paint(role, value) {
      if (profile === 'none') return value
      return sgr(colorCode(role, profile)) + value + sgr(39)
    },
    background() {
      return profile === 'none' ? '' : sgr(colorCode('background', profile, true))
    },
  }
}

export function meter(percent, width, ascii) {
  const filled = Math.round(percent * width / 100)
  const [full, empty] = ascii ? ['#', '.'] : ['■', '·']
  return full.repeat(filled) + empty.repeat(width - filled)
}
