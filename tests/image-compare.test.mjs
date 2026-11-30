import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

test('el comparador sincroniza cada instancia con su control nativo', async () => {
  const source = await readFile(new URL('../mxvi/mxvi.js', import.meta.url), 'utf8')
  function fixture(value) {
    const range = {
      value, listeners: [], attributes: new Map(),
      addEventListener(type, listener) {
        assert.equal(type, 'input')
        this.listeners.push(listener)
      },
      setAttribute(name, text) { this.attributes.set(name, text) },
    }
    const control = { hidden: true }
    const position = new Map()
    const element = {
      dataset: {},
      style: { setProperty: (name, text) => position.set(name, text) },
      querySelector: selector => ({
        '.mx-image-compare__range': range, '.mx-image-compare__control': control,
      })[selector],
    }
    return { range, control, position, element }
  }

  const first = fixture('50')
  const second = fixture('25')
  const document = {
    readyState: 'complete',
    querySelectorAll: selector => selector === '.mx-image-compare' ? [first.element, second.element] : [],
  }
  const window = {}
  runInNewContext(source, { document, window })
  window.MXVI.init(document)
  assert.equal(first.range.listeners.length, 1)
  assert.equal(first.control.hidden, false)
  assert.equal(first.position.get('--mx-compare-position'), '50%')

  for (const value of ['0', '100']) {
    first.range.value = value
    first.range.listeners[0]()
    assert.equal(first.position.get('--mx-compare-position'), value + '%')
    assert.equal(first.range.attributes.get('aria-valuetext'), value + '%')
  }
  assert.equal(second.position.get('--mx-compare-position'), '25%')
})
