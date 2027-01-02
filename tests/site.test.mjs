// Browser checks on the built site. Run "npm run build" first. Other hosts are blocked and nothing is sent.
import { test as run, before, after, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { existsSync, readFileSync, statSync, globSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { extname, join, resolve } from 'node:path'
import * as engines from 'playwright-core'
import { decompress } from 'wawoff2'
const ENGINE = process.env.BROWSER ?? 'chromium', [PART, PARTS] = (process.env.SHARD ?? '0/1').split('/').map(Number)
let nth = 0
// gl: the check needs WebGL. It is skipped only in a browser that has none, and never in Chromium
let webgl = true
const test = (name, fn, gl) => { if (nth++ % PARTS === PART) run(name, t => gl && !webgl ? t.skip('this browser has no WebGL') : fn(t)) }
const DIST = resolve(process.env.DIST ?? 'dist'), TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
let server, base, browser, missing = ''
const LANGS = ['', 'ar/', 'ur/', 'zh/']
const PAGES = globSync('**/*.html', { cwd: DIST }).filter(f => !f.startsWith('google') && !f.endsWith('services/index.html'))
before(async () => {
  server = createServer((q, r) => {
    if (q.url === '/frame') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(`<iframe src="${base}" width="900" height="600"></iframe>`) }
    if (q.url === '/frame-client') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(`<iframe src="${base}client/" width="900" height="600"></iframe>`) }
    let f = join(DIST, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html')
    if (!existsSync(f) || (missing && f.includes(missing))) { r.writeHead(404, { 'content-type': 'text/html' }); return r.end(readFileSync(join(DIST, '404.html'))) }
    r.writeHead(200, { 'content-type': TYPE[extname(f)] ?? 'application/octet-stream' }); r.end(readFileSync(f))
  }).listen(0, '127.0.0.1'); await new Promise(r => server.once('listening', r)); base = `http://127.0.0.1:${server.address().port}/`
  // A test must never open the mail app or any other program on this computer
  const stub = mkdtempSync(join(tmpdir(), 'no-open-')); writeFileSync(join(stub, 'xdg-open'), '#!/bin/sh\nexit 0\n', { mode: 0o755 })
  // No desktop session either. Chromium hands mailto links to the desktop directly, not through xdg-open, and that opened the mail app.
  const env = { ...process.env, PATH: `${stub}:${process.env.PATH}`, DBUS_SESSION_BUS_ADDRESS: 'disabled:' }; delete env.DISPLAY; delete env.WAYLAND_DISPLAY
  browser = await engines[ENGINE].launch({ headless: true, env, ...(ENGINE === 'chromium' ? { ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {}) })
  const p = await browser.newPage(); webgl = await p.evaluate(() => !!document.createElement('canvas').getContext('webgl2')); await p.close()
  if (!webgl && ENGINE === 'chromium') throw new Error('Chromium must have WebGL, or the checks of the models would not run')
})
const via = async (p, href) => { const a = p.locator(`header nav a[href="${href}"]`).first(); if (!(await a.isVisible())) await p.locator('header .dd', { has: p.locator(`a[href="${href}"]`) }).locator('.dd-b').click(); await a.click() }
const answer = async (p, v) => { await p.locator(`.consent [data-v=${v}]`).click() }
// A failed check must not leave its pages running: they slow the next checks and use up the graphics contexts
afterEach(async () => { for (const c of browser?.contexts() ?? []) await c.close().catch(() => {}) })
after(async () => { await browser?.close(); server?.closeAllConnections(); server?.close() })
async function open(path, { w = 1440, h = 900, ...o } = {}) {
  const { ask, ...rest } = o, c = await browser.newContext({ viewport: { width: w, height: h }, ...rest })
  await c.route(u => u.hostname !== '127.0.0.1', r => r.abort())
  const p = await c.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); if (o.ask !== true) await c.addCookies([{ name: 'alx_consent', value: '2.no', url: base }]); await p.goto(base + path); return p
}
const ready = p => p.waitForFunction(() => document.documentElement.classList.contains('ready'), null, { timeout: 20000 })
// The characters a font holds, read from its cmap tables. One font at a time, the decoder keeps a single instance
const fontHolds = async (file) => { const f = Buffer.from(await decompress(readFileSync('public/assets/fonts/' + file))), out = new Set(); let off = 0
  for (let i = 0; i < f.readUInt16BE(4); i++) { const p = 12 + i * 16; if (f.toString('ascii', p, p + 4) === 'cmap') off = f.readUInt32BE(p + 8) }
  for (let i = 0; i < f.readUInt16BE(off + 2); i++) { const p = off + 4 + i * 8, o = off + f.readUInt32BE(p + 4), format = f.readUInt16BE(o)
    if (format === 4) { const seg = f.readUInt16BE(o + 6) / 2, end = o + 14, start = end + 2 * seg + 2, delta = start + 2 * seg, range = delta + 2 * seg
      for (let s = 0; s < seg; s++) { const e = f.readUInt16BE(end + 2 * s), b = f.readUInt16BE(start + 2 * s), d = f.readInt16BE(delta + 2 * s), r = f.readUInt16BE(range + 2 * s); if (b > e) continue
        for (let c = b; c <= e; c++) { const v = r === 0 ? c : f.readUInt16BE(range + 2 * s + r + 2 * (c - b)), g = r !== 0 && v === 0 ? 0 : (v + d) & 0xffff; if (g !== 0) out.add(c) } } }
    else if (format === 12) { const groups = f.readUInt32BE(o + 12); for (let g = 0; g < groups; g++) { const q = o + 16 + 12 * g, b = f.readUInt32BE(q), e = f.readUInt32BE(q + 4), gid = f.readUInt32BE(q + 8); for (let c = b; c <= e; c++) if (gid + (c - b) !== 0) out.add(c) } } }
  return out }
// The characters a font is allowed to serve, as src/style.css declares them
const fontRange = (file) => { const css = readFileSync('src/style.css', 'utf8'), at = css.indexOf(file), block = css.slice(at, css.indexOf('}', at)), out = new Set()
  for (const m of block.matchAll(/U\+([0-9A-Fa-f]{4,6})(?:-([0-9A-Fa-f]{4,6}))?/g)) { const a = parseInt(m[1], 16), b = m[2] ? parseInt(m[2], 16) : a; for (let c = a; c <= b; c++) out.add(c) }
  return out }

test('every page in every language links to Insights in its header', () => {
  const bad = PAGES.filter(f => !(readFileSync(join(DIST, f), 'utf8').match(/<nav id="nav"[\s\S]*?<\/nav>/)?.[0] ?? '').includes('href="/insights/"'))
  assert.ok(PAGES.length > 100); assert.deepEqual(bad, [])
})
test('the Insights link stays through pages, Back and language changes', async () => {
  const p = await open('insights/'), seen = () => p.locator('header nav a[href="/insights/"]').isVisible()
  assert.ok(await seen())
  for (const x of ['products/', 'company/']) { await via(p, `/${x}`); await p.waitForURL('**/' + x); assert.ok(await seen(), x) }
  await p.goBack(); assert.ok(await seen(), 'back')
  for (const l of ['ar', 'ur', 'zh']) { await p.locator('.lang summary').click(); await p.locator(`.lang a[lang="${l}"]`).click(); await p.waitForURL(`**/${l}/**`); assert.ok(await seen(), l) }
  await p.context().close()
})
test('the header fits and nothing scrolls sideways', async () => {
  const bad = []
  for (const w of [390, 768, 901, 1024, 1080, 1440, 1920]) for (const l of LANGS) {
    const p = await open(l + 'solutions/', { w })
    const x = await p.evaluate(() => { const k = [...document.querySelectorAll('header nav > *')].filter(e => e.offsetParent), y = k.map(e => { const b = e.getBoundingClientRect(); return (b.top + b.bottom) / 2 }); return { over: document.documentElement.scrollWidth - innerWidth, spread: k.length ? Math.max(...y) - Math.min(...y) : 0, wrap: k.some(e => e.tagName === 'A' && e.getBoundingClientRect().height > 64), out: k.some(e => { const b = e.getBoundingClientRect(); return b.left < -1 || b.right > innerWidth + 1 }), meet: (() => { const a = document.querySelector('.logo').getBoundingClientRect(), b = document.getElementById('nav').getBoundingClientRect(); return b.width > 0 && innerWidth > 900 && a.left < b.right && b.left < a.right })() } })
    if (x.over > 0 || x.out || x.meet || x.wrap || (w > 900 && x.spread > 8)) bad.push([w, l, x]); await p.context().close()
  }
  assert.deepEqual(bad, [])
})
test('the model returns after the browser takes the graphics away, also through Back', async () => {
  const p = await open('products/'); await ready(p)
  await p.evaluate(() => { const x = document.getElementById('world').getContext('webgl2').getExtension('WEBGL_lose_context'); x.loseContext(); setTimeout(() => x.restoreContext(), 300) })
  await p.waitForTimeout(1200)
  const ok = () => p.evaluate(() => !document.documentElement.classList.contains('no3d') && getComputedStyle(document.getElementById('world')).display !== 'none' && !document.getElementById('world').getContext('webgl2').isContextLost())
  assert.ok(await ok(), 'after restore')
  await p.locator('header nav a[href="/insights/"]').click(); await p.waitForURL('**/insights/'); await p.goBack(); await p.waitForTimeout(2500); assert.ok(await ok(), 'after Back'); assert.deepEqual(p.errors, []); await p.context().close()
}, true)
test('without graphics every main page still shows the mark and no empty band', async () => {
  for (const x of ['', 'products/', 'pricing/', 'company/']) {
    const p = await open(x, { w: 390, h: 844 }); await ready(p); await p.evaluate(() => document.getElementById('world').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()); await p.waitForTimeout(300)
    // Astra places the mobile headline before the artwork. Check both for empty space.
    const mark = p.locator('.flat, .a-sign').first()
    assert.ok(await mark.isVisible(), x)
    const layout = await p.evaluate(() => {
      const header = document.querySelector('header').getBoundingClientRect()
      const art = document.querySelector('.flat, .a-orb').getBoundingClientRect()
      const copy = document.querySelector('.a-type')?.getBoundingClientRect()
      return { gap: (copy?.top ?? art.top) - header.bottom, artGap: art.top - (copy?.bottom ?? header.bottom) }
    })
    assert.ok(layout.gap < 140 && layout.artGap < 140, x + JSON.stringify(layout))
    assert.ok((await mark.boundingBox()).y < 844, x)
    await p.context().close()
  }
}, true)
const pick = async (p, q) => { const i = p.locator(q).first(); await i.locator('xpath=..').locator('span').evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await i.locator('xpath=..').locator('span').click(); assert.ok(await i.isChecked(), q) }
const toStep = async (p, n) => {
  await p.locator('[data-lead=""]').first().evaluate(e => e.click()); await p.locator('.lead-box[open]').waitFor()
  const next = () => p.locator('.lead-nav .btn').click()
  await pick(p, '[name=problem]'); if (await p.locator('[data-step="0"]').isVisible()) await next()
  await p.locator('[data-step="1"]').waitFor(); if (n === 1) return
  await p.fill('#l-story', 'A long enough description of the problem.'); await pick(p, '[name=impacts]'); await next(); await p.locator('[data-step="2"]').waitFor(); if (n === 2) return
  for (const k of ['size', 'place', 'route']) await pick(p, `[name=${k}]`); await next(); await p.locator('[data-step="3"]').waitFor(); if (n === 3) return
  for (const k of ['timing', 'budget', 'role']) await pick(p, `[name=${k}]`); await next(); await p.locator('[data-step="4"]').waitFor(); if (n === 4) return
  for (const [k, v] of [['name', 'Test'], ['email', 'a@example.com'], ['company', 'Test'], ['country', 'Test']]) await p.fill(`#l-${k}`, v); await p.locator('[name=consent]').check(); await next(); await p.locator('[data-step="5"]').waitFor()
}
test('choosing answers never moves the form header or close button away', async () => {
  const bad = []
  for (const [w, h] of [[390, 667], [844, 390], [1024, 600], [1366, 640]]) for (const s of [2, 3]) {
    const p = await open('products/', { w, h }); await toStep(p, s)
    const chips = p.locator(`[data-step="${s}"] .ch span`), n = await chips.count()
    for (const i of [0, Math.floor(n / 2), n - 1]) { await chips.nth(i).click(); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(350) }
    const x = await p.evaluate(() => ({ box: document.querySelector('.lead-box').scrollTop, grid: Math.round(document.querySelector('.lead-grid').getBoundingClientRect().top - document.querySelector('.lead-box').getBoundingClientRect().top) }))
    if (x.box || Math.abs(x.grid) > 1) bad.push([w, h, s, x]); await p.context().close()
  }
  assert.deepEqual(bad, [])
})
test('a brief that could not be sent stays and can be sent again', async () => {
  const p = await open('products/'), keys = []
  await p.context().route('**/api/public/leads', r => { keys.push(r.request().postDataJSON()?.idempotencyKey); return r.abort() })
  await toStep(p, 5); await p.locator('.lead-nav .btn').click(); await p.locator('.lead-done').waitFor()
  await p.locator('.lead-done .again').click(); assert.ok(await p.locator('[data-step="5"]').isVisible())
  await p.locator('.lead-nav .btn').click(); await p.locator('.lead-done').waitFor()
  await p.locator('.lead-x').first().click(); await p.locator('header [data-lead]').click(); await p.locator('.lead-box[open]').waitFor()
  assert.equal(await p.locator('#l-story').inputValue(), 'A long enough description of the problem.'); assert.equal(new Set(keys).size, 1); assert.equal(keys.length, 2); await p.context().close()
})
test('a later step cannot be reached or sent past an answer that was taken back', async () => {
  const p = await open('products/'); let sends = 0; await p.context().route('**/api/public/leads', r => { sends++; return r.abort() })
  await toStep(p, 5); const to = n => p.locator(`.lead-steps [data-go="${n}"]`).click()
  await to(4); await p.locator('[name=consent]').uncheck(); await to(5); assert.ok(await p.locator('[data-step="4"]').isVisible(), 'consent')
  await p.locator('[name=consent]').check(); await p.fill('#l-email', 'broken'); await to(5); assert.ok(await p.locator('[data-step="4"]').isVisible(), 'email')
  await p.fill('#l-email', 'a@example.com'); await to(1); await p.fill('#l-story', ''); await to(5); assert.ok(await p.locator('[data-step="1"]').isVisible(), 'story'); assert.equal(sends, 0); await p.context().close()
})
test('a brief changed after a failed send gets a new key', async () => {
  const p = await open('products/'), keys = []; await p.context().route('**/api/public/leads', r => { if (r.request().method() === 'POST') keys.push(r.request().postDataJSON().idempotencyKey); return r.abort() })
  await toStep(p, 5); const send = async () => { await p.locator('.lead-nav .btn').click(); await p.locator('.lead-done').waitFor() }
  await send(); await p.locator('.lead-done .again').click(); await p.locator('.lead-steps [data-go="1"]').click(); await p.fill('#l-story', 'A corrected description of the problem.'); await p.locator('.lead-steps [data-go="5"]').click(); await send()
  assert.equal(keys.length, 2); assert.notEqual(keys[0], keys[1]); await p.context().close()
})
test('Contact us works on the not found page and never locks scrolling', async () => {
  const p = await open('404.html')
  for (let i = 0; i < 2; i++) { await p.locator('header [data-lead]').click(); await p.locator('.lead-box[open]').waitFor({ timeout: 5000 }); await p.locator('.lead-x').first().click(); await p.waitForFunction(() => document.documentElement.style.overflow === '', null, { timeout: 5000 }) }
  assert.deepEqual(p.errors, []); await p.context().close()
})
test('keyboard focus is visible on main buttons', async () => {
  const p = await open('pricing/'), b = p.locator('header .btn'); const a = await b.screenshot(); await p.locator('.lang summary').focus(); await p.keyboard.press('Tab'); assert.ok(await b.evaluate(e => e === document.activeElement)); const c = await b.screenshot(); assert.notDeepEqual(a, c); await p.context().close()
})
test('the keyboard reaches the privacy choice right after the skip link', async () => {
  const p = await open('pricing/', { ask: true }); assert.ok(await p.evaluate(() => document.querySelector('.skip').nextElementSibling.matches('.consent'))); await p.context().close()
})
test('a wrong answer points to its message', async () => {
  const p = await open('products/'); await toStep(p, 1); await p.locator('.lead-nav .btn').click(); const s = p.locator('#l-story'); assert.equal(await s.getAttribute('aria-describedby'), 'lead-err'); assert.ok(await p.locator('#lead-err').textContent()); await s.fill('Now it is answered well.'); assert.equal(await s.getAttribute('aria-describedby'), null); await p.context().close()
})
test('the language menu is closed when Back returns to the page', async () => {
  const p = await open('pricing/'); await p.locator('.lang summary').click(); await p.evaluate(() => dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }))); assert.equal(await p.locator('details.lang').evaluate(e => e.open), false); await p.context().close()
})
test('a restored deployment choice matches its explanation', async () => {
  const p = await open('approach/'); await p.evaluate(() => { document.querySelector('[value=airgap]').checked = true; dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })) })
  assert.equal(await p.locator('#deploy-out').innerHTML(), await p.evaluate(() => JSON.parse(document.getElementById('i18n').textContent).inf.airgap[1])); await p.context().close()
})
test('with reduced motion the model follows a choice', async () => {
  const p = await open('products/', { reducedMotion: 'reduce' }); await ready(p); await p.locator('#nova').scrollIntoViewIfNeeded(); await p.waitForTimeout(2500)
  const n = await p.evaluate(async () => { const g = document.getElementById('world').getContext('webgl2'); let f = new Set(), o = g.drawElements.bind(g), q = 0; g.drawElements = (...a) => { f.add(performance.now() | 0); q++; return o(...a) }; document.getElementById('t-2').click(); const t = performance.now(); let ticks = 0, seen = 0; while (performance.now() - t < 1500) { const b = q; await new Promise(requestAnimationFrame); ticks++; if (q > b) seen++ } return seen })
  assert.ok(n > 3, `frames ${n}`); await p.context().close()
}, true)
test('a missing file after a release reloads once, not forever', async () => {
  // Exercise stale assets independently of GPU speed on the browser runners.
  const p = await open('', { reducedMotion: 'reduce' })
  const contact = p.locator('header [data-lead]')
  await contact.click({ trial: true })
  let loads = 0
  p.on('load', () => loads++)
  missing = globSync('assets/lead-*.js', { cwd: DIST })[0]
  assert.ok(missing)
  try {
    const [response] = await Promise.all([
      p.waitForResponse(r => r.url() === base + missing),
      p.waitForEvent('load'),
      contact.click()
    ])
    assert.equal(response.status(), 404)
    await p.waitForTimeout(1500)
    assert.equal(loads, 1)
    await contact.click()
    await p.waitForURL('**/contact/')
  } finally { missing = '' }
})
test('no cookies, no local storage and no third party requests', async () => {
  const bad = []
  for (const x of ['', 'insights/', 'ar/', 'contact/', 'privacy.html']) { const c = await browser.newContext(), p = await c.newPage(); await c.route(u => u.hostname !== '127.0.0.1', r => { bad.push(r.request().url()); return r.abort() }); await p.goto(base + x); await p.waitForTimeout(800); if ((await c.cookies()).length || await p.evaluate(() => localStorage.length)) bad.push(x); await c.close() }
  assert.deepEqual(bad, [])
})
const hits = async p => { const h = []; await p.context().route('**/api/public/hit', r => { if (r.request().method() === 'POST') h.push(r.request().postDataJSON()); return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type' } }) }); return h }
test('nothing is counted before a choice or after Reject, and the choice is kept', async () => {
  const p = await open('insights/', { ask: true }), h = await hits(p); await p.waitForTimeout(600); assert.equal(h.length, 0); assert.equal((await p.context().cookies()).length, 0)
  const [a, b] = await p.locator('.consent-b button').all(), x = await a.boundingBox(), y = await b.boundingBox(); assert.equal(x.width, y.width); assert.equal(x.height, y.height)
  await answer(p, 'no'); await via(p, '/products/'); await p.waitForURL('**/products/'); await p.waitForTimeout(600); assert.equal(h.length, 0); assert.equal(await p.locator('.consent').count(), 0)
  const c = await p.context().cookies(); assert.deepEqual([c.length, c[0].name, c[0].value, c[0].sameSite], [1, 'alx_consent', '2.no', 'Lax']); await p.context().close()
})
test('Accept counts visits without personal data and can be withdrawn', async () => {
  const p = await open('insights/', { ask: true }), h = await hits(p); await answer(p, 'yes'); await p.waitForTimeout(500); assert.equal(h.length, 1); assert.deepEqual(Object.keys(h[0]).sort(), ['device', 'event', 'language', 'path', 'source']); assert.equal(h[0].path, '/insights/')
  await via(p, '/company/'); await p.waitForURL('**/company/'); await p.waitForTimeout(500); assert.equal(h.length, 2)
  await p.locator('header [data-lead]').click(); await p.locator('.lead-box[open]').waitFor(); assert.equal(h.at(-1).event, 'form_open'); assert.ok(!h.some(x => x.event === 'email')); await p.locator('.lead-x').first().click()
  const n = h.length; await p.locator('footer [data-consent]').click(); await answer(p, 'no'); await p.reload(); await p.waitForTimeout(600); assert.equal(h.length, n); await p.context().close()
})
test('Google loads only after Accept, once, and never after Reject', async () => {
  const p = await open('insights/', { ask: true }); await hits(p); const g = []; p.on('request', r => { if (/google/.test(new URL(r.url()).hostname)) g.push(r.url()) })
  await p.reload(); await p.waitForTimeout(600); assert.equal(g.length, 0)
  await answer(p, 'yes'); await p.waitForTimeout(600); assert.deepEqual(g, ['https://www.googletagmanager.com/gtag/js?id=G-612W223T3P'])
  const c = await p.evaluate(() => window.dataLayer.map(x => [...x])); assert.equal(c[0][0], 'consent'); assert.deepEqual([c[0][2].ad_storage, c[0][2].ad_user_data, c[0][2].ad_personalization], ['denied', 'denied', 'denied']); assert.equal(c.filter(x => x[0] === 'config').length, 1)
  await p.evaluate(() => { document.cookie = '_ga=x; Path=/'; document.cookie = '_ga_612W223T3P=x; Path=/' })
  await p.locator('footer [data-consent]').click(); await answer(p, 'no')
  // WebKit keeps cookies in another process, so a removal can take a moment to show. Gone within two seconds, or it fails
  let left = []; for (let i = 0; i < 20; i++) { left = (await p.context().cookies()).map(x => x.name); if (left.length === 1) break; await p.waitForTimeout(100) }
  assert.deepEqual(left, ['alx_consent']); const n = g.length; await p.reload(); await p.waitForTimeout(600); assert.equal(g.length, n); await p.context().close()
})
test('a browser privacy signal is a rejection', async () => {
  const c = await browser.newContext(); await c.addInitScript(() => Object.defineProperty(navigator, 'globalPrivacyControl', { value: true })); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort()); const p = await c.newPage(), h = await hits(p); await p.goto(base); await p.waitForTimeout(600); assert.equal(await p.locator('.consent').count(), 0); assert.equal(h.length, 0); await c.close()
})
test('the choice is offered in every language and fits small screens', async () => {
  for (const l of LANGS) { const p = await open(l + 'pricing/', { ask: true, w: 360, h: 640 }), b = await p.locator('.consent').boundingBox(); assert.ok(b.x >= 0 && b.x + b.width <= 360 && b.y >= 0 && b.y + b.height <= 640, l + JSON.stringify(b)); await p.context().close() }
})
test('the consent bar never covers the main button of a page', async () => {
  const bad = []
  for (const x of ['', 'pricing/', 'products/', 'ar/', 'ur/company/', 'zh/']) { const p = await open(x, { ask: true }); const b = await p.locator('.hero .btn').boundingBox(), c = await p.locator('.consent').boundingBox(); if (b.y + b.height > c.y) bad.push([x, b.y + b.height, c.y]); await p.context().close() }
  assert.deepEqual(bad, [])
})
for (const flat of [false, true]) test(`on a phone ${flat ? 'without 3D ' : ''}the privacy choice leaves the words and the main button free`, async () => {
  const bad = []
  for (const [w, h] of [[360, 640], [360, 740], [390, 844], [412, 915]]) for (const x of ['', 'pricing/', 'solutions/', 'products/', 'products/nova.html', 'solutions/team-chat/', 'ar/', 'ar/pricing/', 'ur/', 'ur/company/', 'zh/']) {
    const c = await browser.newContext({ viewport: { width: w, height: h } }); if (flat) await c.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null }); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort()); const p = await c.newPage(); await p.goto(base + x); await p.locator('.consent').waitFor(); if (flat) await p.waitForFunction(() => document.documentElement.classList.contains('no3d'))
    const r = await p.evaluate(() => { const b = e => document.querySelector(e).getBoundingClientRect(), k = b('.consent'); return { title: b('h1').top - k.bottom, button: b('main .btn').top - k.bottom, top: k.top - b('header').bottom } }); if (r.title < 0 || r.button < 0 || r.top < 0) bad.push([w, h, x, r]); await c.close()
  }
  assert.deepEqual(bad, [])
})
test('a not found page speaks the language of its address', async () => {
  for (const [l, dir] of [['ar', 'rtl'], ['ur', 'rtl'], ['zh', '']]) { const p = await open(`${l}/nothing-here`); assert.equal(await p.locator('[data-404]:visible').count(), 1); assert.equal(await p.locator('[data-404]:visible').getAttribute('lang'), l); assert.equal(await p.locator('[data-404]:visible').evaluate(e => e.dir), dir); await p.context().close() }
})
test('leaving with an unfinished brief is asked about first', async () => {
  const p = await open('products/'); let asked = 0; p.on('dialog', d => { asked++; d.accept() }); await toStep(p, 2); await p.reload(); assert.equal(asked, 1); await p.reload(); assert.equal(asked, 1); await p.context().close()
})
test('the background moves, and is a still picture when less motion is asked for', async () => {
  for (const [m, moves] of [['no-preference', true], ['reduce', false]]) { const p = await open('insights/?theme=classic', { reducedMotion: m }); await p.locator('.bg.on').waitFor({ state: 'attached', timeout: 8000 }); await p.waitForTimeout(1500); const n = () => p.evaluate(() => Number(document.querySelector('.bg canvas').dataset.frames)), a = await n(); await p.waitForTimeout(1200); assert.equal(await n() > a, moves, m); assert.deepEqual(p.errors, []); await p.context().close() }
}, true)
test('the background recovers when the browser takes the graphics away', async () => {
  const p = await open('contact/?theme=classic'); await p.locator('.bg.on').waitFor({ state: 'attached' }); await p.evaluate(() => { const x = document.querySelector('.bg canvas').getContext('webgl').getExtension('WEBGL_lose_context'); x.loseContext(); setTimeout(() => x.restoreContext(), 300) }); await p.waitForTimeout(150); await p.locator('.bg.on').waitFor({ state: 'attached', timeout: 4000 }); assert.deepEqual(p.errors, []); await p.context().close()
}, true)
test('email links are marked so the network does not rewrite them', () => {
  for (const f of PAGES) { const h = readFileSync(join(DIST, f), 'utf8'), a = h.indexOf('<!--email_off-->'), b = h.indexOf('<!--/email_off-->'); assert.ok(a > 0 && b > h.lastIndexOf('mailto:'), f); assert.ok(h.indexOf('mailto:') > a, f) }
})
test('the security policy blocks nothing the site uses', async () => {
  const bad = []
  for (const x of ['', 'products/', 'ur/contact/', 'zh/cookies/', 'insights/', 'solutions/', '404.html']) { const p = await open(x); p.on('console', m => /Content Security Policy/i.test(m.text()) && bad.push([x, m.text().slice(0, 140)])); await p.reload(); await p.waitForTimeout(1500); await p.locator('header [data-lead]').evaluate(e => e.click()); await p.locator('.lead-box[open]').waitFor(); await p.context().close() }
  assert.deepEqual(bad, [])
})
test('company and policy pages exist in every language with the same parts as English', () => {
  const read = f => readFileSync(join(DIST, f), 'utf8'), main = h => h.match(/<main[\s\S]*?<\/main>/)[0], count = (h, r) => (h.match(r) ?? []).length
  for (const f of ['enterprise/index.html', 'careers/index.html', 'contact/index.html', 'security/index.html', 'cookies/index.html', 'privacy.html', 'terms.html']) {
    const en = main(read(f)), nums = h => [...new Set(h.replace(/<[^>]+>/g, ' ').match(/\d{2,}/g) ?? [])].sort().join()
    for (const l of ['ar', 'ur', 'zh']) { const h = read(`${l}/${f}`), m = main(h); for (const r of [/<h2/g, /<li/g, /<p[ >]/g, /<a /g, /data-consent/g]) assert.equal(count(m, r), count(en, r), `${l}/${f} ${r}`); assert.equal(nums(m).replace(/^11,|,11(?=,|$)/, ''), nums(en), `${l}/${f} numbers`); assert.ok(h.includes('hreflang="en" href="https://alilabsx.com/' + f.replace('index.html', ''))); assert.ok(read(f).includes(`href="https://alilabsx.com/${l}/`)) }
  }
})
test('another site cannot show the page in a frame', async () => {
  const c = await browser.newContext(); await c.route(u => !['127.0.0.1', 'localhost'].includes(u.hostname), r => r.abort())
  const p = await c.newPage(); await p.goto(base.replace('127.0.0.1', 'localhost') + 'frame'); let f; for (let i = 0; i < 40 && !f; i++) { f = p.frames().find(x => x.url().startsWith(base)); if (!f) await p.waitForTimeout(100) } assert.ok(f, p.frames().map(x => x.url()).join()); await f.waitForFunction(() => document.documentElement.classList.contains('framed'), null, { timeout: 8000 }); assert.equal(await f.evaluate(() => getComputedStyle(document.body).display), 'none'); await c.close()
})
test('without 3D the main button is free and the mark sits beside the words', async () => {
  // In the Astra look the mark is held at the centre of its own picture, so the picture is what must sit beside the words
  const bad = []
  for (const [w, h] of [[1440, 900], [1280, 720], [1024, 768]]) for (const x of ['', 'pricing/', 'ar/', 'ur/company/', 'zh/']) {
    const c = await browser.newContext({ viewport: { width: w, height: h } }); await c.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a) } }); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort())
    const p = await c.newPage(); await p.goto(base + x); await p.waitForFunction(() => document.documentElement.classList.contains('no3d')); await p.locator('.consent').waitFor()
    const r = await p.evaluate(() => { const b = e => document.querySelector(e).getBoundingClientRect(), f = (document.querySelector('.flat') ?? document.querySelector('.a-orb')).getBoundingClientRect(), t = document.createRange(); t.selectNodeContents(document.querySelector('h1')); const q = t.getBoundingClientRect(); return { free: b('.hero .btn').bottom <= b('.consent').top, apart: f.left >= q.right - 1 || f.right <= q.left + 1, seen: f.width > 100 } })
    if (!r.free || !r.apart || !r.seen) bad.push([w, x, r]); await c.close()
  }
  assert.deepEqual(bad, [])
})
test('every internal link and file exists, and the Chinese fonts still cover the Chinese copy', async () => {
  const bad = new Set(); let n = 0
  for (const f of PAGES) for (const m of readFileSync(join(DIST, f), 'utf8').matchAll(/\s(?:href|src|data-u)="(\/[^"]*)"/g)) { n++; const path = decodeURIComponent(m[1].split(/[?#]/)[0]), file = join(DIST, path.endsWith('/') ? path + 'index.html' : path); if (!existsSync(file) || statSync(file).isDirectory()) bad.add(`${f} ${path}`) }
  assert.ok(n > 5000); assert.deepEqual([...bad], [])
  // The same text the subset script builds, so the same characters must be covered
  const zh = (await import('../content/pages-i18n.mjs')).default.zh
  const corpus = [...new Set((readFileSync('content/zh.mjs', 'utf8') + readFileSync('content/solutions.mjs', 'utf8') + readFileSync('src/form.json', 'utf8') + readFileSync('content/consent.mjs', 'utf8') + readFileSync('content/nav.mjs', 'utf8') + readFileSync('content/astra-v2.mjs', 'utf8') + readFileSync('content/cli.mjs', 'utf8') + readFileSync('content/privacy.part.html', 'utf8') + readFileSync('content/cookies.part.html', 'utf8') + JSON.stringify(zh) + JSON.stringify((await import('../content/products-more.mjs')).default.zh) + JSON.stringify((await import('../content/paths.mjs')).default.zh) + JSON.stringify(JSON.parse(readFileSync('content/astra.json', 'utf8')).zh) + '中文，。？！、').split(''))].filter(c => /[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/.test(c))
  const main = await fontHolds('alx-chinese.woff2'), more = []
  for (const f of ['alx-chinese-more-400.woff2', 'alx-chinese-more-700.woff2']) more.push({ file: f, range: fontRange(f), holds: await fontHolds(f) })
  const missing = []
  for (const c of corpus) { const cp = c.codePointAt(0); if (main.has(cp)) continue
    const m = more.find(x => x.range.has(cp)); if (m && m.holds.has(cp)) continue
    missing.push(`${c} U+${cp.toString(16).toUpperCase().padStart(4, '0')} belongs to ${m ? m.file : 'alx-chinese.woff2'}`) }
  assert.deepEqual(missing, [], `the Chinese copy is not covered. Rerun scripts/subset-chinese.mjs with the source font: ${missing.join(' ')}`)
})
test('the client space is linked everywhere, private, and never counts a visit', async () => {
  const h = readFileSync(join(DIST, 'client/index.html'), 'utf8'); assert.match(h, /noindex, nofollow/); assert.ok(!h.includes('google')); assert.ok(!readFileSync(join(DIST, 'sitemap.xml'), 'utf8').includes('/client/'))
  // The client space is private. It carries no consent copy and no analytics
  assert.ok(!h.includes('consent-text'), 'the consent copy'); assert.ok(!h.includes('data-consent'), 'the consent button')
  assert.ok(!/G-[A-Z0-9]{8,}/.test(h), 'the analytics id'); assert.ok(!h.includes('googletagmanager'), 'the analytics loader')
  for (const f of PAGES) assert.equal((readFileSync(join(DIST, f), 'utf8').match(/(?<!firm-client" )href="\/client\/"/g) ?? []).length, 2, f)
  const c = await browser.newContext(), p = await c.newPage(), calls = [], errors = [], files = new Set(); p.on('pageerror', e => errors.push(e.message)); p.on('request', r => { const u = new URL(r.url()); if (u.pathname.endsWith('.js')) files.add(u.pathname) })
  await c.addCookies([{ name: 'alx_consent', value: '2.yes', url: base }])
  await c.route(u => u.hostname !== '127.0.0.1', r => { calls.push(r.request().method() + ' ' + new URL(r.request().url()).pathname); const o = { 'access-control-allow-origin': base.replace(/\/$/, ''), 'access-control-allow-credentials': 'true', 'access-control-allow-headers': 'content-type, x-csrf' }; return r.request().method() === 'OPTIONS' ? r.fulfill({ status: 204, headers: o }) : r.fulfill({ status: 401, headers: o, contentType: 'application/json', body: '{"code":"signed_out","message":"Please sign in."}' }) })
  await p.goto(base + 'client/'); await p.getByRole('heading', { name: 'Client sign in' }).waitFor(); await p.waitForTimeout(800)
  assert.deepEqual([...new Set(calls)].sort(), ['GET /api/public/client/me', 'GET /api/public/client/methods']); assert.equal(await p.locator('.consent').count(), 0)
  // No bundle the client page loads may hold the analytics id or the loader
  const scripts = [...files]; files.clear(); assert.ok(scripts.length > 0, 'no script was loaded')
  for (const f of scripts) { const s = readFileSync(join(DIST, decodeURIComponent(f)), 'utf8'); assert.ok(!s.includes('G-612W223T3P'), f); assert.ok(!s.includes('googletagmanager'), f) }
  // A discovery button on this page must not count a visit either
  await p.locator('[data-lead]').first().click(); await p.waitForTimeout(1500)
  assert.ok(!calls.some(x => x.includes('/hit')), calls.join(' '))
  assert.ok(![...files].some(f => /google/i.test(f)), [...files].join(' '))
  // The page policy must allow the API address the bundle calls
  const api = scripts.map(f => readFileSync(join(DIST, decodeURIComponent(f)), 'utf8')).join('\n').match(/https?:\/\/[^"'`\s]+/g)?.find(x => x.includes('/api/public'))
  assert.ok(api, 'the API address in the bundle'); const origin = new URL(api).origin, csp = h.match(/connect-src[^;"]*/)?.[0] ?? ''
  assert.ok(csp.includes(origin), `the page policy must allow ${origin}: ${csp}`)
  await p.goto(base); await p.goto(base + 'client/#/join/' + 'a'.repeat(43)); await p.getByRole('heading', { name: 'Welcome' }).waitFor(); assert.equal(await p.evaluate(() => location.hash), '')
  await p.setViewportSize({ width: 360, height: 640 }); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); assert.deepEqual(errors, []); await c.close()
})
test('the client space loads no analytics, in the page or in any script it pulls', () => {  const h = readFileSync(join(DIST, 'client/index.html'), 'utf8')
  // Every script and preload the built page names, then everything they import
  const queue = [...new Set([...h.matchAll(/(?:src|href)="(\/assets\/[^"]+\.js)"/g)].map(m => m[1]))], seen = new Set()
  assert.ok(queue.length > 0, 'the client page loads no script')
  while (queue.length) {
    const f = queue.pop(); if (seen.has(f)) continue; seen.add(f)
    const s = readFileSync(join(DIST, decodeURIComponent(f)), 'utf8')
    assert.ok(!/g-[a-z0-9]{8,}/i.test(s), `${f} holds the analytics id`)
    assert.ok(!/googletagmanager/i.test(s), `${f} holds the analytics loader`)
    // The legal words are the engine's, so the site types none of them
    assert.ok(!/qualified or certificate-based digital signature/i.test(s), `${f} types the disclosure`)
    assert.ok(!/evidence of the electronic signature/i.test(s), `${f} types the record wording`)
    for (const m of s.matchAll(/from"\.\/([^"]+\.js)"/g)) queue.push('/assets/' + m[1])
    for (const m of s.matchAll(/import\("\.\/([^"]+\.js)"\)/g)) queue.push('/assets/' + m[1])
  }
  // The signing record is asked for by its own name
  const entry = [...h.matchAll(/src="(\/assets\/[^"]+\.js)"/g)].map(m => m[1])[0]
  assert.ok(readFileSync(join(DIST, entry), 'utf8').includes('signing-record'), 'the signing record path')
})
test('the client space refuses to be framed, and the policy allows no inline script', async () => {
  const h = readFileSync(join(DIST, 'client/index.html'), 'utf8')
  assert.ok(!/script-src[^;]*unsafe-inline/.test(h), 'the client policy must not allow an inline script')
  for (const m of h.matchAll(/<script([^>]*)>/g)) assert.ok(/src="/.test(m[1]) || /type="application\/(ld\+)?json"/.test(m[1]), `an inline script on the client page: ${m[1]}`)
  // A framed copy shows a plain message and no form
  const c = await browser.newContext(); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort())
  const p = await c.newPage(); await p.goto(base + 'frame-client')
  const frame = p.frameLocator('iframe')
  await frame.getByText('meant to be opened on its own').waitFor({ timeout: 20000 })
  assert.equal(await frame.locator('form').count(), 0, 'a framed copy shows a sign in form')
  assert.equal(await frame.locator('dialog').count(), 0, 'a framed copy opens a dialog')
  await c.close()
})
test('the client space signs up like NOVA, resets a password, offers Google only when it is on, and explains a Google return', async () => {
  const c = await browser.newContext(), p = await c.newPage(), posts = [], errors = []; p.on('pageerror', e => errors.push(e.message))
  const o = { 'access-control-allow-origin': base.replace(/\/$/, ''), 'access-control-allow-credentials': 'true', 'access-control-allow-headers': 'content-type, x-csrf' }
  let google = true, reset = true, signedIn = false
  await c.route(u => u.hostname !== '127.0.0.1', r => {
    const q = r.request(), path = new URL(q.url()).pathname, json = (status, body) => r.fulfill({ status, headers: o, contentType: 'application/json', body: JSON.stringify(body) })
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: o })
    if (path.endsWith('/methods')) return json(200, { google, reset })
    if (q.method() === 'POST') posts.push([path.split('/client/')[1], JSON.parse(q.postData())])
    if (path.endsWith('/register')) { signedIn = true; return json(201, { user: {}, csrf: 'c' }) }
    if (path.endsWith('/password/forgot') || path.endsWith('/password/reset')) return json(200, { ok: true })
    if (path.endsWith('/me') && signedIn) return json(200, { user: { id: 'u', clientId: 'c', email: 'ann@acme.co', name: 'Ann Lee', role: 'owner', totpOn: false, password: true }, csrf: 'c', statement: 's', accept: 'a' })
    if (path.endsWith('/overview')) return json(200, { projects: [], documents: [], invoices: [], threads: [], services: [] })
    return json(401, { code: 'signed_out', message: 'Please sign in.' })
  })
  await p.goto(base + 'client/'); await p.getByRole('heading', { name: 'Client sign in' }).waitFor()
  assert.match(await p.getByRole('link', { name: 'Continue with Google' }).getAttribute('href'), /\/api\/public\/client\/google\/start$/)
  await p.getByRole('button', { name: "Don't have an account? Sign up" }).click(); await p.getByRole('heading', { name: 'Create a new account' }).waitFor()
  await p.getByRole('link', { name: 'Sign up with Google' }).click(); await p.getByRole('alert').filter({ hasText: 'tick the box' }).waitFor()
  await p.locator('#client').getByLabel('Your name', { exact: true }).fill('Ann Lee'); await p.locator('#client').getByLabel('Company', { exact: true }).fill('Acme Logistics'); await p.locator('#client').getByLabel('Email', { exact: true }).fill('ann@acme.co')
  await p.locator('#client').getByLabel('Password', { exact: true }).fill('a long phrase'); await p.locator('#client').getByLabel('Confirm password').fill('a long phrase')
  assert.match(await p.getByRole('link', { name: 'Sign up with Google' }).getAttribute('href'), /google\/start\?terms=1$/)
  const text = await p.locator('#client').innerText(); assert.ok(!/[:/|]/.test(text), 'no colons, slashes or pipes in the visible copy ' + text)
  await p.locator('#client').getByLabel(/I agree to the/).check(); await p.getByRole('button', { name: 'Create account' }).click(); await p.getByRole('heading', { name: 'Welcome, Ann Lee' }).waitFor()
  assert.deepEqual(posts.find(x => x[0] === 'register')?.[1], { email: 'ann@acme.co', name: 'Ann Lee', company: 'Acme Logistics', password: 'a long phrase', acceptedTerms: true })
  // Sign out after signing up comes back to sign in
  signedIn = false; await p.getByRole('button', { name: 'Sign out' }).click(); await p.getByRole('heading', { name: 'Client sign in' }).waitFor()
  await p.goto(base); await p.goto(base + 'client/'); await p.getByRole('button', { name: 'Forgot your password?' }).click()
  await p.locator('#client').getByLabel('Email', { exact: true }).fill('ann@acme.co'); await p.getByRole('button', { name: 'Send reset link' }).click(); await p.getByRole('heading', { name: 'Check your email' }).waitFor()
  await p.goto(base); await p.goto(base + 'client/#/reset/' + 'b'.repeat(43)); await p.getByRole('heading', { name: 'Choose a new password' }).waitFor(); assert.equal(await p.evaluate(() => location.hash), '')
  await p.locator('#client').getByLabel('New password').fill('a new long phrase'); await p.locator('#client').getByLabel('Confirm password').fill('a new long phrase'); await p.getByRole('button', { name: 'Save new password' }).click(); await p.getByRole('heading', { name: 'Password changed' }).waitFor()
  assert.deepEqual(posts.find(x => x[0] === 'password/reset')?.[1], { token: 'b'.repeat(43), password: 'a new long phrase' })
  await p.goto(base); await p.goto(base + 'client/#/google/totp'); await p.getByRole('alert').filter({ hasText: 'two-step sign in' }).waitFor(); assert.equal(await p.evaluate(() => location.hash), '')
  google = false; reset = false; await p.goto(base); await p.goto(base + 'client/#/signup'); await p.getByRole('heading', { name: 'Create a new account' }).waitFor(); assert.equal(await p.getByRole('link', { name: /Google/ }).count(), 0)
  await p.getByRole('button', { name: 'Already have an account? Sign in' }).click(); await p.getByRole('button', { name: 'Forgot your password?' }).click(); await p.getByText('is not switched on yet').waitFor()
  await p.setViewportSize({ width: 360, height: 640 }); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); assert.deepEqual(errors, []); await c.close()
})

// The two AI infrastructure pages. Each tool answers, says so plainly when an input is impossible,
// never shows a broken number, and hands its answers to the enquiry form
const broken = /\b(NaN|undefined|null|Infinity)\b/
test('the AI infrastructure checker, cost and filter answer plainly and never show a broken number', async () => {
  const p = await open('ai-infrastructure-intelligence/'); await p.locator('#ix-check-out').waitFor()
  const data = JSON.parse(await p.locator('#infra-data').textContent()); assert.ok(Object.keys(data).length)
  await p.selectOption('select[name=model]', 'deepseek-v4-pro'); await p.selectOption('select[name=hw]', 'h200-sxm'); await p.selectOption('select[name=n]', '8')
  await assert.doesNotReject(p.waitForFunction(() => /H200/.test(document.querySelector('#ix-check-out').textContent)))
  const check = await p.locator('#ix-check-out').innerText(); assert.ok(!broken.test(check), check); assert.match(check, /rough estimate|does not fit|Not enough/i)
  assert.ok(!broken.test(await p.locator('#ix-cost-out').innerText()))
  await p.fill('input[name=hours]', '30'); await assert.doesNotReject(p.waitForFunction(() => /at most 24/.test(document.querySelector('#ix-cost-out').textContent)))
  await p.fill('input[name=hours]', '24')
  const all = await p.locator('#models tr[data-job]').count(); await p.click('.ix-filter button[data-f=speech]')
  const some = await p.locator('#models tr[data-job]:visible').count(); assert.ok(some > 0 && some < all, `${some} of ${all}`)
  assert.ok(!broken.test(await p.locator('main').innerText())); assert.deepEqual(p.errors, []); await p.context().close()
})

test('a large private request is sized as one eight chip server and reaches an engineer with its answers', async () => {
  const p = await open('ai-infrastructure-sourcing/')
  for (const [n, v] of [['job', 'chat'], ['job', 'docs'], ['people', '250'], ['data', 'building'], ['quality', 'best'], ['place', 'dc'], ['when', 'soon']]) await p.locator(`input[name=${n}][value="${v}"]`).check({ force: true })
  await assert.doesNotReject(p.waitForFunction(() => /Machines that could do it/.test(document.querySelector('#ix-fit-out').textContent)))
  const fit = await p.locator('#ix-fit-out').innerText()
  assert.match(fit, /One server with 8 × H200/); assert.doesNotMatch(fit, /\b2 × DGX/); for (const card of await p.locator('#ix-fit-out .ix-mini li').allInnerTexts()) if (/DGX/.test(card)) assert.match(card, /whole system/, card); assert.ok(!broken.test(fit), fit)
  await p.click('#ix-fit-out [data-lead]'); await p.waitForSelector('dialog.lead-box[open]')
  assert.match(await p.locator('#l-story').inputValue(), /250/); assert.equal(await p.locator('[name=problem]:checked').getAttribute('value'), 'private-ai')
  assert.deepEqual(p.errors, []); await p.context().close()
})

test('both AI infrastructure pages fit a phone without sideways scrolling', async () => {
  for (const x of ['ai-infrastructure-intelligence/', 'ai-infrastructure-sourcing/']) {
    const p = await open(x, { w: 360, h: 780 }); await p.waitForLoadState('load')
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, x); assert.deepEqual(p.errors, []); await p.context().close()
  }
})

// The header groups and the four looks ALX Ops can choose
test('the header groups open one at a time, close on Escape and outside, and lead to every page', async () => {
  const p = await open('')
  const ai = p.locator('.dd-ai .dd-b'), work = p.locator('.dd-work .dd-b')
  await ai.click(); assert.equal(await ai.getAttribute('aria-expanded'), 'true'); assert.ok(await p.locator('#dd-ai a[href="/ai-infrastructure-sourcing/#fit"]').first().isVisible())
  await work.click(); assert.equal(await ai.getAttribute('aria-expanded'), 'false'); assert.ok(await p.locator('#dd-work a[href="/solutions/"]').isVisible())
  await p.keyboard.press('Escape'); assert.equal(await work.getAttribute('aria-expanded'), 'false'); assert.ok(await work.evaluate(e => e === document.activeElement))
  await work.click(); const box = await p.locator('#dd-work').boundingBox(); await p.mouse.click(5, box.y + box.height + 12); assert.equal(await work.getAttribute('aria-expanded'), 'false')
  await via(p, '/ai-infrastructure-sourcing/#fit'); await p.waitForURL('**/ai-infrastructure-sourcing/#fit'); assert.equal(await p.locator('.dd-ai .dd-b').getAttribute('data-here'), '')
  for (const l of LANGS) { const h = readFileSync(join(DIST, l + 'index.html'), 'utf8').match(/<nav id="nav"[\s\S]*?<\/nav>/)[0]
    for (const x of ['/ai-infrastructure-intelligence/#checker', '/ai-infrastructure-sourcing/#fit', '/insights/']) assert.ok(h.includes(`href="${x}"`), `${l} ${x}`)
    for (const k of ['solutions', 'pricing', 'products', 'approach', 'company']) assert.ok(h.includes(`href="/${l}${k}/"`), `${l} ${k}`) }
  assert.deepEqual(p.errors, []); await p.context().close()
})

// Blueprint and Light draw no 3D. Astra draws its own orbit on the home page and a glow on every other page
const LOOKS = ['classic', 'datahall', 'blueprint', 'light', 'astra']
const lum = c => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
test('every look reads clearly, fits every screen and shows its own background', async () => {
  const bad = []
  for (const look of LOOKS) for (const [x, w] of [['', 1440], ['ai-infrastructure-intelligence/', 1440], ['ar/pricing/', 390], ['zh/contact/', 1024], ['insights/', 390]]) {
    const p = await open(`${x}?theme=${look}`, { w, h: 860 }); await p.waitForTimeout(400)
    const r = await p.evaluate(() => { const css = getComputedStyle(document.documentElement), body = getComputedStyle(document.body), bg = css.getPropertyValue('--ink').trim(), cv = document.createElement('canvas').getContext('2d'); cv.fillStyle = bg; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data
      return { theme: document.documentElement.dataset.theme, text: body.color, ink: `rgb(${d[0]},${d[1]},${d[2]})`, over: document.documentElement.scrollWidth - innerWidth, canvas: getComputedStyle(document.querySelector('.bg canvas')).display, glow: getComputedStyle(document.querySelector('.bg')).backgroundImage, orbit: !!document.querySelector('.a-silk') } })
    const [a, b] = [lum(r.text), lum(r.ink)], ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
    if (r.theme !== look || ratio < 7 || r.over > 0 || ['blueprint', 'light', 'astra'].includes(look) !== (r.canvas === 'none') || (look === 'astra' && (!r.glow.includes('gradient') || (x === '') !== r.orbit)) || p.errors.length) bad.push([look, x, w, r, ratio.toFixed(1), p.errors])
    await p.context().close()
  }
  assert.deepEqual(bad, [])
})

test('a preview look follows links, and the chosen look is the one ALX Ops saved', async () => {
  const p = await open('?theme=blueprint'); await via(p, '/pricing/'); await p.waitForURL('**/pricing/?theme=blueprint'); assert.equal(await p.evaluate(() => document.documentElement.dataset.theme), 'blueprint')
  await p.goto(base + '?theme=nonsense'); const saved = JSON.parse(readFileSync('content/theme.json', 'utf8')).theme; assert.equal(await p.evaluate(() => document.documentElement.dataset.theme), saved)
  for (const f of PAGES.slice(0, 40)) assert.match(readFileSync(join(DIST, f), 'utf8'), new RegExp(`<html[^>]* data-theme="${saved}"`), f)
  await p.context().close()
})

test('the data hall lights move, and are still when less motion is asked for', async () => {
  for (const [m, moves] of [['no-preference', true], ['reduce', false]]) { const p = await open('insights/?theme=datahall', { reducedMotion: m }); await p.locator('.bg.on').waitFor({ state: 'attached', timeout: 8000 }); await p.waitForTimeout(1500); const n = () => p.evaluate(() => Number(document.querySelector('.bg canvas').dataset.frames)), a = await n(); await p.waitForTimeout(1200); assert.equal(await n() > a, moves, m); assert.deepEqual(p.errors, []); await p.context().close() }
}, true)

test('the team directory stays private until the staff service returns an approved list', async () => {
  const html = readFileSync(join(DIST,'team/index.html'),'utf8')
  assert.match(html,/noindex, nofollow/)
  assert.doesNotMatch(html,/googletagmanager|google-analytics|data-consent|127\.0\.0\.1/)
  assert.ok(!readFileSync(join(DIST,'sitemap.xml'),'utf8').includes('/team/'))
  for (const f of PAGES) assert.ok(readFileSync(join(DIST,f),'utf8').includes('href="/team/"'), f)
  const c = await browser.newContext({viewport:{width:375,height:760}})
  try {
    const p = await c.newPage()
    let payload = {state:'signed-out'}
    await c.route(u=>u.hostname!=='127.0.0.1', r=>{
      if (!r.request().url().endsWith('alx_crm.team_resources.directory')) return r.abort()
      return r.fulfill({json:{message:payload},headers:{'Access-Control-Allow-Origin':new URL(base).origin,'Access-Control-Allow-Credentials':'true'}})
    })
    await p.goto(base+'team/')
    await p.locator('#team-message').filter({hasText:'Sign in to see'}).waitFor()
    assert.equal(await p.locator('#team-items a').count(),0)
    const item = {name:'Example',group:'Resources',text:'Sample entry',vector:'M3 3H25V25H3Z',url:'https://alilabsx.com/'}
    payload={state:'active',items:[item,{...item,name:'Sample',url:'https://alilabsx.com/insights/'}]}
    await p.reload()
    await p.locator('#team-directory').waitFor()
    assert.equal(await p.locator('#team-items a svg').count(),2)
    await p.fill('#team-find','Example')
    assert.equal(await p.locator('#team-items a').count(),1)
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    payload={state:'active',items:[{...item,url:'https://example.org/'}]}
    await p.reload()
    await p.locator('#team-retry').waitFor()
    assert.equal(await p.locator('#team-items a').count(),0)
    payload={state:'restricted'}
    await p.click('#team-retry')
    await p.locator('#team-switch').waitFor()
    assert.equal(await p.locator('#team-items a').count(),0)
  } finally {await c.close()}
})
test('the rent calculator respects zero inputs, contract totals, migration costs and the two-tool example', async () => {
  const p = await open('open-numbers/',{w:390,h:850})
  try {
    await p.locator('#on-year').waitFor()
    assert.equal(await p.textContent('#on-year'),'$42,531')
    await p.click('#on-example')
    assert.equal(await p.textContent('#on-m'),'$725')
    await p.fill('[name=share]','0')
    assert.equal(await p.textContent('#on-m'),'$0')
    await p.fill('[name=share]','20')
    await p.fill('[name=people]','1')
    assert.equal(await p.textContent('#on-m'),'$145')
    await p.fill('[name=actual]','0')
    assert.equal(await p.textContent('#on-m'),'$0')
    await p.fill('[name=actual]','725')
    await p.fill('[name=setup]','5000')
    await p.fill('[name=ongoing]','225')
    assert.match(await p.textContent('#on-decision'),/\$13,000 less.*10 months/)
    await p.fill('[name=ongoing]','800')
    assert.match(await p.textContent('#on-decision'),/\$7,700 more/)
    await p.fill('[name=actual]','-1')
    assert.equal(await p.locator('#on-net').count(),0)
    await p.click('#on-calc [type=reset]')
    await p.locator('#on-year').waitFor()
    assert.equal(await p.textContent('#on-year'),'$42,531')
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    assert.deepEqual(p.errors,[])
  } finally { await p.context().close() }
})

test('the guide directory links every article once and opens its worked example', async () => {
  const p = await open('insights/', { w: 390 })
  try {
    const links = await p.locator('.subject li a').evaluateAll(nodes => nodes.map(n => n.pathname))
    assert.equal(links.length, new Set(links).size)
    assert.deepEqual(links.sort(), PAGES.filter(x => /^insights\/[^/]+\/index\.html$/.test(x)).map(x => '/' + x.replace('index.html','')).sort())
    await p.locator('.worked').click()
    await p.waitForSelector('#on-m')
    assert.equal(await p.textContent('#on-m'), '$725')
    assert.deepEqual(p.errors, [])
  } finally { await p.context().close() }
})

test('phone menus reach the last infrastructure section and selected solution', async () => {
  const p = await open('ai-infrastructure-intelligence/', { w: 390, reducedMotion:'reduce' })
  try {
    await p.selectOption('.ix-sub select', '#method')
    await p.waitForURL('**/#method')
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await p.goto(base + 'ar/solutions/#solutions')
    const n = await p.locator('.solution-select option').count()
    await p.selectOption('.solution-select', String(n - 1))
    assert.equal(await p.getAttribute('#sol-read','href'), await p.locator('input[name=sol]').last().getAttribute('data-u'))
    assert.deepEqual(p.errors, [])
  } finally { await p.context().close() }
})

test('product search keeps demo links, request context and a way back in every language', async () => {
  for (const [i, query] of ['passwords', 'كلمات المرور', 'پاس ورڈز', '密码'].entries()) {
    const p = await open(LANGS[i] + 'products/#directory', { w: i ? 375 : 1440, reducedMotion: 'reduce' })
    const search = p.locator('.finder-search input')
    await search.fill('zzzzzz')
    assert.ok(await p.locator('.finder-status').textContent())
    assert.equal(await p.locator('#product-list li:visible').count(), 0)
    await search.fill(query)
    await p.locator('#product-list a[href="#vault"]').click()
    await p.locator('#vault [data-lead]').click()
    await p.locator('.lead-box[open]').waitFor()
    assert.equal(await p.locator('.lead-product').textContent(), 'VAULT')
    await p.keyboard.press('Escape')
    await p.locator('#vault .demo-return').click()
    assert.equal(await search.inputValue(), query)
    await p.locator('.finder-search button').click()
    assert.equal(await p.locator('#product-list li:visible').count(), 12)
    assert.ok(await search.evaluate(el => el === document.activeElement))
    assert.deepEqual(p.errors, [])
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await p.close()
  }
})

test('Astra tour reaches localized solutions and individual demos with keyboard and touch', async () => {
  for (const locale of LANGS) {
    const p = await open(locale + 'products/?theme=astra', { w: locale ? 360 : 1280, h: 740, reducedMotion: 'reduce' })
    const opener = p.locator('.hero .a-tour')
    await opener.click()
    const dialog = p.locator('.journey-dialog[open]')
    const options = dialog.locator('.journey-option')
    await options.first().press('Enter')
    const links = dialog.locator('.tour-list a')
    assert.deepEqual(await links.evaluateAll(as => as.map(a => a.pathname)), await p.locator('footer .f-sol a').evaluateAll(as => as.map(a => a.pathname)))
    await dialog.locator('.journey-back').click()
    assert.ok(await options.first().evaluate(b => b === document.activeElement))
    await options.nth(2).click()
    assert.equal(await dialog.locator('.journey-cta').getAttribute('hreflang'), 'en')
    await p.keyboard.press('Escape')
    assert.ok(await opener.evaluate(b => b === document.activeElement))
    await opener.click()
    await options.nth(1).click()
    assert.equal(await links.count(), 12)
    assert.ok(await dialog.locator('.journey-body').evaluate(el => el.scrollWidth <= el.clientWidth))
    await links.last().click()
    await p.waitForURL('**/products/?theme=astra#alx-cli')
    assert.equal(await dialog.count(), 0)
    await p.waitForFunction(() => document.getElementById('alx-cli').getBoundingClientRect().top < innerHeight)
    assert.deepEqual(p.errors, [])
    await p.close()
  }
})

test('homepage product controls keep focus, localized destinations and the artwork in sync', async () => {
  for (const l of LANGS) {
    const p = await open(l + '?theme=astra', { w: 360, h: 640, reducedMotion: 'reduce', ask: true })
    await p.locator('.rail-root').waitFor()
    if (!l) {
      const button = await p.locator('.hero .btn').boundingBox()
      assert.ok(button.y + button.height <= 640)
    }
    await answer(p, 'no')
    const demo = p.locator('.rail-demo:visible')
    const rtl = l === 'ar/' || l === 'ur/'
    await demo.press(rtl ? 'ArrowLeft' : 'ArrowRight')
    assert.ok(await demo.evaluate(el => el === document.activeElement))
    assert.equal(await demo.getAttribute('href'), '/' + l + 'products/#nova')
    assert.equal(await p.locator('.rail-story:visible').getAttribute('href'), '/' + l + 'products/nova.html')
    assert.equal(await p.locator('.a-sign').getAttribute('src'), '/brand/nova-mark.svg')
    await demo.press('Home')
    await p.locator('.rail-prev').click()
    assert.equal(await demo.getAttribute('href'), '/' + l + 'products/#alx-cli')
    await p.locator('.rail-next').click()
    assert.equal(await demo.getAttribute('href'), '/' + l + 'products/#nova-bots')
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.deepEqual(p.errors, [])
    await p.close()
  }
})

test('Services retains seven capabilities and Our Work pairs problems with products', async () => {
  for (const l of LANGS) {
    const p = await open(l+'services/')
    assert.equal(await p.locator('#services .services h3').count(), 7)
    await p.goto(base+l+'products/')
    assert.equal(await p.locator('#solutions input[name=sol]').count(), 14)
    assert.equal(await p.locator('#product-list li').count(), 12)
    await p.goto(base+l+'solutions/online-store/')
    assert.equal(await p.locator('.solution-work').getAttribute('href'), '/'+l+'products/storeloom.html')
    await p.goto(base+l+'pricing/')
    const prices = [45, 65, 85]
    assert.deepEqual(await p.locator('#rates strong').allTextContents(), prices.map(x => '$' + x))
    const graph = JSON.parse(await p.locator('script[type="application/ld+json"]').textContent())['@graph']
    const units = graph.filter(x => x['@type'] === 'Service').map(x => x.offers.priceSpecification)
    assert.deepEqual(units.map(x => x.price), prices)
    assert.ok(units.every(x => x.priceCurrency === 'USD' && x.referenceQuantity.unitCode === 'HUR'))
    for (const file of ['agents.txt', 'llms.txt']) {
      const copy = readFileSync(join(DIST, file), 'utf8')
      for (const price of prices) assert.ok(copy.includes('USD ' + price + ' per hour'))
      assert.doesNotMatch(copy, /prices are not published/i)
    }
    await p.context().close()
  }
})
test('free discovery opens an enquiry without a paid scope', async () => {
  const p = await open('pricing/')
  const ask = p.locator('.hero [data-lead="Free discovery call"]')
  assert.match(await ask.getAttribute('href'), /Free%20discovery%20call/)
  await ask.click()
  await p.locator('.lead-box[open]').waitFor()
  await p.context().close()
})
test('pricing links carry product scope, comparison numbers stay local', async () => {
  const p = await open('pricing/?product=nova#plan')
  await p.waitForFunction(() => document.querySelector('#project').value === 'nova')
  await p.locator('#plan input[type=checkbox]').first().check()
  const fields = p.locator('#plan input[type=number]')
  for (const [i,n] of ['200','1700','50'].entries()) await fields.nth(i).fill(n)
  await p.selectOption('#years','3')
  assert.deepEqual(await p.locator('.cost-results output').allTextContents(),['$7,200.00','$3,500.00'])
  assert.match(await p.getAttribute('#quote','data-lead'), /NOVA.*Consulting/)
  assert.doesNotMatch(await p.getAttribute('#quote','href'), /1700/)
  await fields.first().fill('-1')
  assert.equal(await p.locator('.cost-results output:visible').count(),0)
  await p.context().close()
})

test('new work connects capability, preview, story and pricing', async () => {
  const p = await open('products/#directory')
  await p.locator('#product-list a[href="#alx-cli"]').click()
  assert.ok(await p.locator('#alx-cli a[href="/services/#service-3"]').count())
  for (const key of ['alx-cli', 'exora']) {
    await p.locator('#'+key+' [data-job]').first().click()
    await p.locator('#'+key+' ol li').first().waitFor()
    assert.equal(await p.locator('#'+key+' .work-context a').last().getAttribute('href'), '/pricing/?product='+key+'#plan')
    assert.ok(await p.locator('#'+key+' a[href="/products/'+key+'.html"]').count())
  }
  assert.deepEqual(p.errors, [])
  await p.context().close()
})

test('infrastructure offers verified localized R5 installation instructions', async () => {
  for (const l of LANGS) {
    const p = await open(l+'ai-infrastructure/cli/install/',{w:360,h:760})
    const url = await p.locator('#install [download]').first().getAttribute('href')
    const checksum = readFileSync(join(DIST,url+'.sha256'),'utf8').split(' ')[0]
    assert.ok((await p.locator('.terminal code').first().textContent()).includes(checksum))
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.equal(await p.locator('.terminal button:visible').count(),4)
    await p.context().close()
  }
})

test('the client CLI page requests a code explicitly and clears it on revoke', async () => {
  const p = await browser.newPage()
  const calls = []
  await p.route(u => u.hostname !== '127.0.0.1', async route => {
    const req = route.request(), path = new URL(req.url()).pathname
    const headers = {'access-control-allow-origin':base.slice(0,-1),'access-control-allow-credentials':'true','access-control-allow-headers':'Content-Type, X-CSRF','access-control-allow-methods':'GET, POST, OPTIONS'}
    if (req.method()==='OPTIONS') return route.fulfill({status:204,headers})
    if (req.method()==='POST') calls.push([path,req.headers()['x-csrf']])
    const json = path.endsWith('/me') ? {user:{name:'Pilot'},csrf:'fixture'} : path.endsWith('/code') ? {code:'a'.repeat(32)} : {}
    await route.fulfill({headers,json})
  })
  await p.goto(base+'client/#/cli')
  await p.locator('.pilot-code').waitFor({state:'attached'})
  assert.deepEqual(calls,[])
  await p.getByText('Get one-time code').click()
  await p.getByText('a'.repeat(32)).waitFor()
  await p.getByText('Revoke access').click()
  await p.getByText(/has been revoked/).waitFor()
  assert.equal(await p.locator('.pilot-code').textContent(),'')
  assert.deepEqual(calls,[['/api/public/client/cli/code','fixture'],['/api/public/client/cli/revoke','fixture']])
  await p.close()
})

test('Solutions links problems directly to localized product demos and keeps custom work separate', async () => {
  for (const l of LANGS) {
    const p = await open(l+'solutions/', {w:390, reducedMotion:'reduce'})
    const paths = ['crm','alx-console','nova-bots','alpha','storeloom'].map(k => '/'+l+'products/#'+k)
    assert.deepEqual(await p.locator('.problem-matches a').evaluateAll(links => links.map(a => a.getAttribute('href'))), paths)
    await p.selectOption('.solution-select','12')
    assert.equal(await p.getAttribute('#sol-match','href'),paths[4])
    await p.selectOption('.solution-select','13')
    assert.equal(await p.getAttribute('#sol-match','href'),'/'+l+'services/#service-3')
    await p.locator('.problem-matches a').last().click()
    await p.waitForURL(base+l+'products/#storeloom')
    await p.locator('#storeloom').waitFor()
    await p.context().close()
  }
})
