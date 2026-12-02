import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

const script = readFileSync(new URL('../mxvi/themes.js', import.meta.url), 'utf8')
const css = readFileSync(new URL('../mxvi/themes.css', import.meta.url), 'utf8')

function loadTheme({ stored, light, storageDenied = false }) {
  const html = new Map()
  const storage = new Map([['test.theme', stored]])
  const changes = []
  const document = new EventTarget()
  const window = new EventTarget()
  const media = new EventTarget()
  media.matches = light
  window.matchMedia = () => media
  Object.defineProperty(window, 'localStorage', {
    get() {
      if (storageDenied) throw new Error('Storage denied')
      return { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) }
    },
  })
  document.readyState = 'loading'
  document.currentScript = { getAttribute: () => 'test.theme' }
  document.documentElement = { setAttribute: (name, value) => html.set(name, value) }
  document.querySelectorAll = () => []
  document.addEventListener('mxvi:themechange', event => changes.push([event.detail.preference, event.detail.theme]))

  runInNewContext(script, { window, document, CustomEvent })
  return { api: window.MXVITheme, html, storage, media, changes }
}

test('theme IDs match the CSS palettes and a stored theme applies synchronously', () => {
  const { api, html, storage } = loadTheme({ stored: 'pantone-2027', light: true })
  const ids = [...css.matchAll(/^:root\[data-mx-theme='([^']+)'\] \{/gm)].map(match => match[1])
  assert.deepEqual(Object.keys(api.options), ['system', ...ids])
  assert.equal(html.get('data-mx-theme'), 'pantone-2027')
  assert.equal(api.get().preference, 'pantone-2027')
  assert.throws(() => api.set('toString'), { name: 'RangeError' })
  assert.equal(storage.get('test.theme'), 'pantone-2027')
})

test('unknown saved preferences follow the OS and explicit preferences override it', () => {
  const { api, html, storage, media, changes } = loadTheme({ stored: 'old-theme', light: true })
  assert.equal(api.get().preference, 'system')
  assert.equal(html.get('data-mx-theme'), 'light')
  media.matches = false
  media.dispatchEvent(new Event('change'))
  api.set('inverted')
  media.matches = true
  media.dispatchEvent(new Event('change'))
  assert.equal(html.get('data-mx-theme'), 'inverted')
  assert.equal(storage.get('test.theme'), 'inverted')
  api.set('system')
  assert.equal(html.get('data-mx-theme'), 'light')
  assert.deepEqual(changes, [['system', 'dark'], ['inverted', 'inverted'], ['system', 'light']])
})

test('blocked storage still lets the user change theme', () => {
  const { api, html } = loadTheme({ storageDenied: true, light: false })
  assert.equal(html.get('data-mx-theme'), 'dark')
  api.set('light')
  assert.equal(html.get('data-mx-theme'), 'light')
  assert.equal(api.get().preference, 'light')
})
