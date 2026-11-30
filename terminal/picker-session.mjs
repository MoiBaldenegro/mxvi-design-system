import { emitKeypressEvents } from 'node:readline'
import { filterTokens, pickerFrame, updatePicker } from './token-picker.mjs'

export function pickToken({ tokens, query, ascii, theme, input, output, signals = process }) {
  return new Promise((resolve, reject) => {
    let state = { query, selected: 0 }
    const raw = input.isRaw
    let alternate = false
    let finished = false

    function finish(result, error) {
      if (finished) return
      finished = true
      input.off('keypress', keypress)
      input.off('end', cancel)
      input.off('error', fail)
      output.off('resize', render)
      output.off('error', fail)
      signals.off('SIGINT', interrupt)
      signals.off('SIGTERM', terminate)
      signals.off('exit', cancel)
      try {
        input.setRawMode(raw)
      } catch (restoreError) {
        error ||= restoreError
      }
      input.pause()
      try {
        if (alternate && !output.destroyed) output.write('\x1b[0m\x1b[?25h\x1b[?1049l')
      } catch (restoreError) {
        error ||= restoreError
      }
      if (error) reject(error)
      else resolve(result)
    }

    function cancel() { finish({ code: 1 }) }
    function interrupt() { finish({ code: 130 }) }
    function terminate() { finish({ code: 143 }) }
    function fail(error) { finish(undefined, error) }

    function render() {
      try {
        const lines = pickerFrame({
          ...state, tokens, theme, ascii, width: (output.columns || 80) - 1, height: output.rows || 24,
        })
        output.write(theme.background() + '\x1b[H' + lines.join('\x1b[K\r\n') + '\x1b[J')
      } catch (error) {
        fail(error)
      }
    }

    function keypress(text, key = {}) {
      if (key.name === 'escape') return cancel()
      if (key.ctrl && key.name === 'c') return interrupt()
      if ((output.columns || 80) < 33 || (output.rows || 24) < 11) return
      if (key.name === 'return' || key.name === 'enter') {
        const selected = filterTokens(tokens, state.query)[state.selected]
        if (selected) finish({ code: 0, selected })
        return
      }
      state = updatePicker(state, text, key, tokens)
      render()
    }

    try {
      emitKeypressEvents(input)
      signals.on('SIGINT', interrupt)
      signals.on('SIGTERM', terminate)
      signals.on('exit', cancel)
      input.on('end', cancel)
      input.on('error', fail)
      input.on('keypress', keypress)
      output.on('resize', render)
      output.on('error', fail)
      input.setRawMode(true)
      alternate = true
      output.write('\x1b[?1049h\x1b[?25l')
      render()
      if (!finished) input.resume()
    } catch (error) {
      fail(error)
    }
  })
}
