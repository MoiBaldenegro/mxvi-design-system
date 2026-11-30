import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const cli = 'scripts/check-tokens-sync.mjs'
const localTokens = 'mxvi/tokens.css'

function runNode(...args) {
  const result = spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8', timeout: 5000 })
  assert.ifError(result.error)
  assert.equal(result.signal, null)
  return result
}

test('tokens CLI reports a successful comparison for a compatible local stylesheet', () => {
  const result = runNode(cli, localTokens)
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /Tokens in sync with moisesbaldenegro\.com \([1-9]\d* tokens\)\./)
  assert.equal(result.stderr, '')
})

test('tokens CLI reports an absent local stylesheet and fails', () => {
  const result = runNode(cli, 'tests/fixtures/__missing-site-tokens__.css')
  assert.notEqual(result.status, 0)
  assert.match(result.stderr, /ENOENT.*__missing-site-tokens__\.css/)
})

test('tokens CLI reports an incompatible local stylesheet and fails', () => {
  const result = runNode(cli, 'tests/fixtures/incompatible-site-tokens.css')
  assert.notEqual(result.status, 0)
  assert.match(result.stderr, /Tokens out of sync with moisesbaldenegro\.com/)
  assert.match(result.stderr, /different value for --color-background/)
})

test('importing the token helpers leaves the CLI idle', () => {
  const result = runNode('--input-type=module', '--eval', `
    import assert from 'node:assert/strict'
    import { compareTokens, normalize, parseTokens } from './${cli}'

    const tokens = parseTokens(':root { --example: #ABC; }')
    assert.equal(tokens.get('--example'), normalize('#abc'))
    assert.deepEqual(compareTokens(tokens, tokens), { missing: [], different: [], extra: [] })
  `, '--', 'tests/tokens-sync.test.mjs', localTokens)
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stdout, '')
  assert.equal(result.stderr, '')
})
