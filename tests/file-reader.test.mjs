import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

test('el explorador alterna paneles y conserva la lectura estática si el marcado es incompleto', async () => {
  const source = await readFile(new URL('../mxvi/mxvi.js', import.meta.url), 'utf8')
  function fixture(ids, targets) {
    const status = { textContent: '' }
    const panels = ids.map(id => ({
      id, hidden: false, querySelector: () => ({ textContent: `guide/${id}` }),
    }))
    const buttons = targets.map((id, index) => {
      const attributes = new Map([['aria-controls', id], ['aria-pressed', String(index === 0)]])
      return {
        listeners: [],
        getAttribute: name => attributes.get(name),
        setAttribute: (name, value) => attributes.set(name, value),
        addEventListener(type, listener) {
          assert.equal(type, 'click')
          this.listeners.push(listener)
        },
      }
    })
    const tree = { hidden: true, querySelectorAll: () => buttons }
    const reader = {
      dataset: {},
      querySelector: selector => selector === '.mx-file-reader__tree' ? tree : status,
      querySelectorAll: () => panels,
    }
    return { buttons, panels, reader, status, tree }
  }

  const valid = fixture(['intro', 'tokens'], ['intro', 'tokens'])
  const incomplete = fixture(['intro', 'tokens'], ['intro', 'missing'])
  const window = {}
  const document = {
    readyState: 'complete',
    querySelectorAll: selector => selector === '.mx-file-reader' ? [valid.reader, incomplete.reader] : [],
  }
  runInNewContext(source, { document, window })
  window.MXVI.init(document)
  assert.equal(incomplete.tree.hidden, true)
  assert.deepEqual(incomplete.panels.map(panel => panel.hidden), [false, false])
  assert.equal(valid.tree.hidden, false)
  assert.deepEqual(valid.panels.map(panel => panel.hidden), [false, true])

  const second = valid.buttons[1]
  assert.equal(second.listeners.length, 1)
  second.listeners[0]()
  assert.equal(second.getAttribute('aria-pressed'), 'true')
  assert.equal(valid.buttons[0].getAttribute('aria-pressed'), 'false')
  assert.equal(valid.status.textContent, 'guide/tokens')
  assert.deepEqual(valid.panels.map(panel => panel.hidden), [true, false])
})
