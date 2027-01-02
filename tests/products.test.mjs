import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MORE, FORMS } from '../content/products-more.mjs'
const keys = ['nova-bots', 'nova', 'loco', 'storeloom', ...MORE]
for (const locale of ['', 'ar/', 'ur/', 'zh/']) test('Product scenes and stories ' + (locale || 'en'), () => {
  const read = path => readFileSync(locale + path, 'utf8')
  const list = read('products/index.html')
  const company = read('company/index.html')
  assert.deepEqual([...company.matchAll(/<li data-mark="(\d+)"/g)].map(m => Number(m[1])), keys.map((_,i) => i))
  assert.doesNotMatch(list, /<div[^>]*data-form=/)
  const forms = keys.map(key => {
    const html = read('products/' + key + '.html')
    const form = html.match(/data-product="([^"]+)"/)[1]
    assert.equal((html.match(/data-ch[ =>]/g) || []).length, 4)
    assert.equal(list.split('data-form="' + form + '"').length, 2)
    if (MORE.includes(key)) {
      assert.equal(form, FORMS[key])
      assert.ok(list.includes('data-flow="' + key + '" data-model="' + form + '"'))
    }
    return form
  })
  assert.equal(new Set(forms).size, keys.length)
})

test('render requests coalesce, settle, and recover after a pause', async () => {
  const { frameLoop } = await import('../src/frame-loop.ts')
  const pending = new Map()
  let id = 0, frames = 0, animate = false
  globalThis.requestAnimationFrame = fn => { pending.set(++id, fn); return id }
  globalThis.cancelAnimationFrame = key => pending.delete(key)
  const tick = () => {
    assert.equal(pending.size, 1)
    const fn = pending.get(id)
    pending.clear()
    fn(16)
  }
  try {
    const loop = frameLoop(() => { if (++frames === 1) loop.wake() }, () => animate)
    loop.wake()
    loop.wake()
    tick()
    tick()
    assert.equal(pending.size, 0)
    animate = true
    loop.wake()
    tick()
    assert.equal(pending.size, 1)
    loop.pause()
    loop.wake()
    assert.equal(pending.size, 0)
    animate = false
    loop.resume()
    tick()
    assert.equal(pending.size, 0)
  } finally {
    delete globalThis.requestAnimationFrame
    delete globalThis.cancelAnimationFrame
  }
})
