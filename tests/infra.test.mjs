// The AI infrastructure pages. Calculations, data checks and the refresh, without a browser or a network.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runCost, memNeed, fitVerdict, speedCeiling, speedWord, recommend, activeShare, realSpeed, plan, unitOf } from '../src/infra-calc.mjs'
import { MEASURED } from '../content/infra-measured.mjs'
import { agrees, weightBytes, fromConfig, stated, plain, serialize, refresh, plausible } from '../scripts/infra-refresh.mjs'
import { MODELS, CLASSES } from '../content/infra-catalog.mjs'
import { HARDWARE, TIERS, KINDS } from '../content/infra-hardware.mjs'
import { INTEL, SOURCING, ASK } from '../content/infra-pages.mjs'
import { infraPages } from '../scripts/infra-pages.mjs'

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), `${a} is not ${b}`)

test('running cost, worked by hand', () => {
  const r = runCost({ watts: 350, hours: 10, busy: 1, tps: 40, price: 0.2 })
  near(r.kwhDay, 3.5)                 // 350 / 1000 x 10
  near(r.tokensDay, 1_440_000)        // 40 x 3600 x 10
  near(r.kwhPerMillion, 2.430555556)  // 3.5 / 1,440,000 x 1,000,000
  near(r.powerPerMillion, 0.486111111)
  near(r.powerPer1000, 0.000486111)
  near(r.tokensPerKwh, 411428.5714)
  near(r.costYear, 3.5 * 0.2 * 365)
})

test('idle hours and cooling are counted, and only busy hours generate tokens', () => {
  const r = runCost({ watts: 350, idle: 50, hours: 10, busy: 0.5, pue: 1.5, tps: 40, price: 0.2 })
  near(r.kwhDay, 3.0)                 // (350 x 5 + 50 x 5) / 1000 x 1.5
  near(r.tokensDay, 720_000)          // 40 x 3600 x 5
})

test('the machine cost is spread over its years and the cheaper choice is named honestly', () => {
  const r = runCost({ watts: 350, hours: 10, busy: 1, tps: 40, price: 0.2, hw: 10000, years: 4, upkeep: 500, api: 1 })
  near(r.hwPerMillion, 3000 / 525.6)  // (10000 / 4 + 500) per year over 525.6 million tokens a year
  near(r.apiYear, 525.6)
  near(r.ownYear, 255.5 + 3000)
  assert.equal(r.cheaper, 'service')
  assert.equal(runCost({ watts: 350, hours: 24, busy: 1, tps: 400, price: 0.1, api: 10 }).cheaper, 'own')
})

test('impossible inputs get a plain message, never a broken number', () => {
  const base = { watts: 350, hours: 10, busy: 0.3, tps: 40, price: 0.2 }
  for (const bad of [{ watts: 0 }, { watts: -1 }, { hours: 0 }, { hours: 25 }, { busy: 0 }, { busy: 1.2 }, { tps: 0 }, { price: -1 }, { pue: 0.9 }, { idle: 400 }, { watts: NaN }, { hours: Infinity }, { years: 0 }, { api: -2 }, { watts: '350' }]) {
    const r = runCost({ ...base, ...bad })
    assert.ok(typeof r.error === 'string' && r.error.length > 5, JSON.stringify(bad))
    assert.ok(!/[:/|]/.test(r.error), r.error)
  }
  for (const v of Object.values(runCost(base))) if (typeof v === 'number') assert.ok(Number.isFinite(v))
})

test('memory, fit and speed estimates', () => {
  near(memNeed({ params: 8e9 }, '4'), 4.8)
  near(memNeed({ params: 8e9 }, '8'), 9.6)
  near(memNeed({ params: 8e9 }), 19.2)
  near(memNeed({ params: 8e9, bytes: 9e9, twice: ['params', 'bytes'] }), 10.8)  // a checked release size wins
  near(memNeed({ params: 8e9, bytes: 9e9, twice: [] }), 19.2)                   // an unchecked size is not trusted
  assert.equal(memNeed({}), null)
  assert.equal(fitVerdict(80, 40), 'roomy'); assert.equal(fitVerdict(80, 70), 'tight'); assert.equal(fitVerdict(80, 90), 'no'); assert.equal(fitVerdict(0, 10), 'unknown')
  near(speedCeiling(1000, { params: 8e9 }, '4'), 250)
  assert.ok(activeShare({ experts: { total: 128, active: 8 } }) < 0.2)
  assert.ok(speedCeiling(1000, { params: 30e9, experts: { total: 128, active: 8 } }, '4') > speedCeiling(1000, { params: 30e9 }, '4'))
  assert.equal(speedWord(50), 'fast'); assert.equal(speedWord(20), 'steady'); assert.equal(speedWord(3), 'slow'); assert.equal(speedWord(null), 'unknown')
})

test('machines are sized as people buy them, eight chips to a server, plus memory per conversation', () => {
  const h200 = { id: 'h200-sxm', tier: 'server', kind: 'accel', mem: 141, watts: 700 }, dgx = { id: 'dgx-b200', tier: 'server', kind: 'accel', mem: 1440, watts: 14300 }, card = { id: 'rtx-pro-6000', tier: 'workstation', kind: 'gpu', mem: 96, watts: 600 }
  assert.equal(unitOf(h200), 'chip'); assert.equal(unitOf(dgx), 'system'); assert.equal(unitOf(card), 'card')
  const p = plan(h200, 612, 250, 'server')                 // 612 GB model plus 250 GB for conversations
  assert.deepEqual([p.n, p.servers, p.mem, p.watts, p.total], [8, 1, 1128, 5600, 862])
  assert.equal(plan(h200, 2000, 250, 'server'), null)      // more than two servers is a cluster
  assert.equal(plan(h200, 2000, 250, 'cluster').servers, 3)
  assert.equal(plan(dgx, 612, 250, 'server').n, 1)
  assert.equal(plan(card, 60, 10, 'workstation').n, 1); assert.equal(plan(card, 250, 10, 'workstation').n, 4); assert.equal(plan(card, 500, 10, 'workstation'), null)
  assert.equal(plan({ ...card, mem: null }, 10, 1, 'desk'), null)
  near(realSpeed(100, {}), 75); near(realSpeed(100, { experts: { total: 8, active: 2 } }), 30); assert.equal(realSpeed(null, {}), null)
})

test('our own measurements say what ran, when and how many times', () => {
  for (const m of MEASURED) { assert.match(m.date, /^\d{4}-\d{2}-\d{2}$/); assert.ok(m.runs >= 1 && m.model && m.machine && m.runtime && m.results.length); for (const [k, v] of m.results) assert.ok(!/[:|]/.test(k + v), v) }
})

test('the recommendation follows the published rules', () => {
  assert.equal(recommend({ job: ['chat'], people: 'more', quality: 'best', data: 'building', place: 'dc' }).setup, 'cluster')
  assert.deepEqual(recommend({ job: ['chat'], people: 'more', quality: 'best' }).cls, ['frontier', 'flagship'])
  assert.equal(recommend({ job: ['chat'], people: '1', quality: 'routine', place: 'desk' }).setup, 'desk')
  assert.equal(recommend({ job: ['edge'], people: '10', quality: 'routine' }).setup, 'edge')
  assert.equal(recommend({ job: ['docs'], people: '250', quality: 'high', place: 'room' }).setup, 'server')
  const rent = recommend({ job: ['chat'], people: '50', quality: 'high', data: 'any', place: 'none' })
  assert.equal(rent.cloud, true); assert.ok(rent.why.some(w => /renting/.test(w)))
  assert.equal(recommend({ job: ['chat'], people: '50', quality: 'high', data: 'building', place: 'none' }).cloud, false)
  assert.ok(recommend({ job: ['chat'], people: '1000', quality: 'high', place: 'desk' }).prepare.some(p => /does not belong in an office/.test(p)))
  for (const r of [rent, recommend({ job: ['speech', 'vision'], people: '10', quality: 'high', data: 'country', place: 'room' })]) for (const s of [...r.why, ...r.prepare]) assert.ok(!/[:/|]/.test(s), s)
})

test('a release is checked twice only when file sizes and number counts agree', () => {
  assert.equal(agrees(16e9, { BF16: 8e9 }), 'plain')
  assert.equal(agrees(8.3e9, { BF16: 1e8, I8: 16e9 }), 'packed4')  // 4-bit numbers stored two to a byte
  assert.equal(agrees(30e9, { BF16: 8e9 }), false)                  // duplicate copies in the folder
  assert.equal(agrees(16e9, { WEIRD: 8e9 }), false)
  assert.equal(weightBytes([{ type: 'file', path: 'a.safetensors', size: 5 }, { type: 'file', path: 'original/b.safetensors', size: 9 }]), 5)
  assert.equal(weightBytes([{ type: 'file', path: 'transformer/a.safetensors', lfs: { size: 7 } }]), 7)
  assert.deepEqual(fromConfig({ text_config: { max_position_embeddings: 262144, num_experts: 128, top_k_experts: 8 } }), { context: 262144, experts: { total: 128, active: 8 } })
  assert.deepEqual(fromConfig({ max_position_embeddings: 10 }), {})
  assert.ok(plausible.params(8e9) && !plausible.params(0) && !plausible.params(NaN))
})

test('a machine figure counts only near the product name, in the ways people write it', () => {
  const t = plain('<p>The <b>H200</b> has 141GB of HBM3e at 4.8&nbsp;TB/s and draws up to 700W.</p>' + ' filler'.repeat(400) + '<p>H100 1,792 GB/s 575 W</p>')
  assert.ok(stated(t, 'H200', 'mem', 141)); assert.ok(stated(t, 'H200', 'bw', 4800)); assert.ok(stated(t, 'H200', 'watts', 700))
  assert.ok(!stated(t, 'H200', 'watts', 575))     // written beside another product, too far away
  assert.ok(stated(t, 'H100', 'bw', 1792))        // 1,792 GB/s
  assert.ok(!stated(t, 'H200', 'mem', 41))        // 141 is not 41
  assert.ok(!stated(t, 'B300', 'mem', 141))       // the product is not on the page
  assert.ok(stated(plain('DGX B300 2.1 TB total memory, 14 kW'), 'B300', 'mem', 2100))
  assert.ok(stated(plain('DGX B300 2.1 TB total memory, 14 kW'), 'B300', 'watts', 14000))
  assert.ok(!stated(plain('DGX B300 2.1 TB/s'), 'B300', 'mem', 2100))
})

// A recorded release, served instead of the network
function fakeNet(files) {
  return async url => {
    const u = String(url), body = files[u.split('?')[0]] ?? files[u]
    if (body === undefined) return new Response('', { status: 404 })
    return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status: 200 })
  }
}
const REC = {
  'https://huggingface.co/api/models/acme/Model-8B': { safetensors: { total: 8e9, parameters: { BF16: 8e9 } }, cardData: { license: 'apache-2.0' }, createdAt: '2026-01-02T00:00:00Z' },
  'https://huggingface.co/api/models/acme/Model-8B/tree/main': [{ type: 'file', path: 'model-1.safetensors', size: 8e9 }, { type: 'file', path: 'model-2.safetensors', size: 8e9 }],
  'https://huggingface.co/acme/Model-8B/resolve/main/config.json': { max_position_embeddings: 131072 },
}

test('the refresh is idempotent, keeps good data when a source fails, and rejects jumps', async () => {
  const real = globalThis.fetch, m = [{ id: 'm8', hf: 'acme/Model-8B' }]
  try {
    globalThis.fetch = fakeNet(REC)
    const a = await refresh(m, { models: {} }, '2026-12-05')
    assert.deepEqual(a.next.models.m8.twice, ['params', 'bytes']); assert.equal(a.next.models.m8.context, 131072); assert.equal(a.failed, 0)
    const b = await refresh(m, a.next, '2026-12-05')
    assert.equal(serialize(b.next), serialize(a.next))
    // The source goes away. Everything stays as it was, date included
    globalThis.fetch = async () => { throw new Error('offline') }
    const c = await refresh(m, a.next, '2026-12-06')
    assert.equal(c.failed, 1); assert.equal(serialize(c.next), serialize(a.next))
    // The size suddenly doubles. The last good size stays and it is no longer counted as checked twice
    globalThis.fetch = fakeNet({ ...REC, 'https://huggingface.co/api/models/acme/Model-8B': { ...REC['https://huggingface.co/api/models/acme/Model-8B'], safetensors: { total: 16e9, parameters: { BF16: 16e9 } } } })
    const d = await refresh(m, a.next, '2026-12-07')
    assert.equal(d.next.models.m8.params, 8e9); assert.deepEqual(d.next.models.m8.twice, [])
  } finally { globalThis.fetch = real }
})

test('the saved facts are complete, sensible and written the same way every time', () => {
  const text = readFileSync('content/infra-facts.json', 'utf8'), facts = JSON.parse(text)
  assert.equal(serialize(facts), text)
  for (const m of MODELS) {
    const f = facts.models[m.id]
    assert.ok(f, `${m.id} has no facts, run node scripts/infra-refresh.mjs`)
    assert.ok(CLASSES[m.cls], m.id); assert.match(f.checked, /^\d{4}-\d{2}-\d{2}$/); assert.ok(f.source.startsWith('https://huggingface.co/'))
    if (f.params) assert.ok(plausible.params(f.params), m.id)
  }
  assert.equal(new Set(MODELS.map(m => m.id)).size, MODELS.length)
  for (const h of HARDWARE) {
    assert.ok(TIERS[h.tier] && KINDS[h.kind] && h.key && h.sources.length, h.id)
    const f = facts.hardware?.[h.id]; assert.ok(f, `${h.id} was never checked`)
    for (const [k, s] of Object.entries(f.found)) for (const i of s) assert.ok(i >= 0 && i < h.sources.length, `${h.id} ${k}`)
  }
  assert.ok(Object.values(facts.models).filter(f => f.twice?.length).length >= MODELS.length * 0.6, 'most model figures are checked twice')
})

test('visible words follow the house style, no colons, slashes or pipes', () => {
  const words = []
  const walk = v => { if (typeof v === 'string') words.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!['path', 'id'].includes(k)) walk(x) }
  walk([INTEL, SOURCING, ASK.map(q => [q.q, q.a.map(x => x[1])]), MODELS.map(m => [m.name, m.use, m.maker]), Object.values(CLASSES), HARDWARE.map(h => [h.name, h.maker]), Object.values(TIERS), Object.values(KINDS)])
  for (const w of words) assert.ok(!/[:|]|(?<![<\w])\/(?!\w*>)/.test(w), w)
})

test('the measured benchmark and its four homepage summaries distinguish generated tokens from words', () => {
  const b = MEASURED.find(m => m.id === 'r1-14b-rtx3060')
  assert.equal(b.runs, 1)
  assert.equal(b.contextTokens, 8192)
  assert.equal(b.generatedTokens, 32)
  assert.equal(b.generationTokensPerSecond, 33)
  assert.equal(b.gpuDeltaMiB, 10167)
  assert.equal(b.kv, 'f16')
  assert.match(b.source, /^https:\/\/github\.com\/Ali-Labs-X\/loco\/blob\/[a-f0-9]{40}\/results\/report\.md$/)
  assert.match(b.results[0][1], /33 generated tokens per second.*32-token completion/)
  const astra = JSON.parse(readFileSync('content/astra.json', 'utf8'))
  for (const [l, term] of Object.entries({ en: 'generated tokens', ar: 'توكن', ur: 'ٹوکن', zh: '词元' })) {
    assert.ok(astra[l][30].includes('33') && astra[l][30].includes(term), l)
    assert.ok(astra[l][31].includes('32'), l)
  }
})

test('calculator inputs, outputs and enquiry use output tokens, matching the formula', () => {
  const page = infraPages({ page: (lang, path, title, desc, html) => html, mail: () => 'mailto:test@example.invalid' })[0][1]
  assert.match(page, /Output tokens per second, all users<input name="tps"/)
  assert.match(page, /A service price per million output tokens, to compare<input name="api"/)
  assert.match(page, /A token is a unit of text used by the model, not a word/)
  assert.match(page, /33 generated tokens per second/)
  assert.match(page, /Read the benchmark report/)
  const ui = readFileSync('src/infra.ts', 'utf8')
  assert.match(ui, /Output tokens per month/)
  assert.match(ui, /Total per million output tokens/)
  assert.match(ui, /base.tps\} output tokens per second/)
  assert.doesNotMatch(page + ui, /words written per second|words per second|per million words/i)
  const cost = runCost({ watts: 350, hours: 10, busy: 1, tps: 33, price: 0.2, api: 1 })
  near(cost.tokensDay, 33 * 3600 * 10)
  near(cost.apiYear, cost.tokensDay * 365 / 1e6)
})
