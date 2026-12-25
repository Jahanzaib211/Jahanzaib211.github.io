import { test } from 'node:test'
import assert from 'node:assert/strict'
import { refresh } from '../scripts/infra-refresh.mjs'

const model = { id: 'example', hf: 'example/release' }
const API = 'https://huggingface.co/api/models/example/release'
const TREE = API + '/tree/main'
const CFG = 'https://huggingface.co/example/release/resolve/main/config.json'
const release = {
  [API]: { safetensors: { total: 8e9, parameters: { BF16: 8e9 } }, cardData: { license: 'apache-2.0' } },
  [TREE]: [{ type: 'file', path: 'model.safetensors', size: 16e9 }],
  [CFG]: { max_position_embeddings: 131072 }
}
const fake = files => async url => {
  const value = files[String(url).split('?')[0]]
  return value === undefined ? new Response('', { status: 404 }) : Response.json(value)
}

test('partly inaccessible sources do not relabel retained data as checked today', async t => {
  t.mock.method(globalThis, 'fetch', fake(release))
  const today = '2026-12-05'
  const saved = (await refresh([model], { models: {} }, today)).next
  assert.equal(saved.models.example.checked, today)
  assert.deepEqual(saved.models.example.twice, ['params', 'bytes'])
  const { [TREE]: _tree, [CFG]: _cfg, ...partial } = release
  globalThis.fetch = fake(partial)
  const nextDay = '2026-12-06'
  const { next, notes, failed } = await refresh([model], saved, nextDay)
  const row = next.models.example
  assert.equal(failed, 0)
  assert.equal(row.context, 131072)
  assert.equal(row.bytes, 16e9)
  assert.equal(row.checked, today)
  assert.deepEqual(row.twice, [])
  assert.match(notes.join('\n'), /retained bytes, context, kept its previous checked date/)
  globalThis.fetch = fake(release)
  const restored = await refresh([model], next, '2026-12-07')
  assert.equal(restored.next.models.example.checked, '2026-12-07')
  assert.deepEqual(restored.next.models.example.twice, ['params', 'bytes'])
})

test('rejected parameter jumps cannot make a retained earlier value look fresh', async t => {
  t.mock.method(globalThis, 'fetch', fake(release))
  const before = (await refresh([model], { models: {} }, '2026-12-05')).next
  globalThis.fetch = fake({
    ...release,
    [API]: { ...release[API], safetensors: { total: 16e9, parameters: { BF16: 16e9 } } },
    [TREE]: [{ type: 'file', path: 'model.safetensors', size: 32e9 }]
  })
  const { next, notes } = await refresh([model], before, '2026-12-06')
  assert.equal(next.models.example.params, 8e9)
  assert.equal(next.models.example.checked, '2026-12-05')
  assert.deepEqual(next.models.example.twice, [])
  assert.match(notes.join('\n'), /retained params/)
})
