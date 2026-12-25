import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('the sitemap lists the English-only investor page once and no translated investor pages', () => {
  const sitemap = readFileSync('public/sitemap.xml', 'utf8')
  const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m => m[1])
  const investor = entries.filter(entry => /<loc>https:\/\/alilabsx\.com\/(?:ar\/|ur\/|zh\/)?investors\/<\/loc>/.test(entry))
  assert.equal(investor.length, 1)
  assert.match(investor[0], /<loc>https:\/\/alilabsx\.com\/investors\/<\/loc>/)
  assert.doesNotMatch(investor[0], /<xhtml:link/)
  assert.doesNotMatch(sitemap, /https:\/\/alilabsx\.com\/(?:ar|ur|zh)\/investors\//)
  assert.doesNotMatch(readFileSync('investors/index.html', 'utf8'), /rel="alternate"[^>]*hreflang=/)
})
