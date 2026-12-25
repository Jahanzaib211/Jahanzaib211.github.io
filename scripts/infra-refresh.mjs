// Refreshes content/infra-facts.json from the makers' own Hugging Face releases, for the models
// in content/infra-catalog.mjs. Safe to run any number of times: it never deletes, keeps the last
// good value when a source fails or looks wrong, and writes only when something changed.
// The site always builds from the file as it is, so a failed refresh can never take a page down.
// Usage: node scripts/infra-refresh.mjs        INFRA_DATE=YYYY-MM-DD fixes the date (tests)
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const OUT = 'content/infra-facts.json', HF = 'https://huggingface.co'
const HEAD = { 'User-Agent': 'Mozilla/5.0 (compatible; alilabsx-site-data/1; +https://alilabsx.com)' }
// One request per site at a time, a little over a second apart, so no site is ever hurried
const lastAt = new Map()
async function polite(url) { const h = new URL(url).host, wait = (lastAt.get(h) ?? 0) + 1100 - Date.now(); lastAt.set(h, Date.now() + Math.max(0, wait)); if (wait > 0) await new Promise(r => setTimeout(r, wait)) }

// Bytes each stored number takes, by the precision names Hugging Face reports
export const BYTES = { F64: 8, I64: 8, F32: 4, I32: 4, U32: 4, BF16: 2, F16: 2, I16: 2, F8_E4M3: 1, F8_E5M2: 1, F8_E8M0: 1, I8: 1, U8: 1, BOOL: 1, F4: 0.5, U4: 0.5, I4: 0.5 }

// Values outside these limits are a fault in the source and are never published
export const plausible = {
  params: n => Number.isFinite(n) && n > 5e7 && n < 1e13,
  bytes: n => Number.isFinite(n) && n > 1e8 && n < 2e13,
  context: n => Number.isInteger(n) && n >= 512 && n <= 50_000_000,
}

// Two independent measurements of one release: the file sizes on disk, and the tensor count times
// the bytes of each tensor's precision. Scales and padding are allowed 8 percent.
// Many new releases store 4-bit numbers two to a byte and report them as I8 or U8; that reading is tried second.
// Returns false, 'plain' or 'packed4'.
export function agrees(fileBytes, byDtype) {
  const size = packed => { let e = 0; for (const [d, n] of Object.entries(byDtype ?? {})) { if (BYTES[d] === undefined) return 0; e += n * (packed && (d === 'I8' || d === 'U8') ? 0.5 : BYTES[d]) } return e }
  const near = e => e > 0 && Math.abs(fileBytes - e) / e <= 0.08
  if (near(size(false))) return 'plain'
  if (['I8', 'U8'].some(d => byDtype?.[d]) && near(size(true))) return 'packed4'
  return false
}

// The weights of the release. Files at the top level, or every file when the release is split into parts
export function weightBytes(tree) {
  const st = (tree ?? []).filter(f => f.type === 'file' && f.path.endsWith('.safetensors'))
  const top = st.filter(f => !f.path.includes('/'))
  return (top.length ? top : st).reduce((a, f) => a + (f.lfs?.size ?? f.size ?? 0), 0)
}

// The settings that matter to a buyer, read from the model's own config
export function fromConfig(cfg) {
  const c = cfg?.text_config ?? cfg ?? {}, r = {}
  const ctx = c.max_position_embeddings ?? cfg?.max_position_embeddings
  if (plausible.context(ctx)) r.context = ctx
  const experts = c.n_routed_experts ?? c.num_experts ?? c.num_local_experts ?? c.moe_num_experts
  const active = c.num_experts_per_tok ?? c.top_k_experts ?? c.moe_topk ?? c.num_experts_per_token ?? c.moe_k
  if (Number.isInteger(experts) && experts > 1 && Number.isInteger(active) && active >= 1 && active < experts) r.experts = { total: experts, active }
  return r
}

// Page text without markup, spacing made uniform so figures can be found as people write them
export const plain = html => html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;|&#x202f;|&thinsp;|\u00a0|\u202f/gi, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ')

// Ways a figure is written. 1792 GB per second may appear as 1,792 GB/s, 1792GB/s or 1.8 TB/s
const num = n => { const t = String(+n.toFixed(2)); return [t, n >= 1000 && Number.isInteger(n) ? n.toLocaleString('en-US') : null].filter(Boolean) }
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
export function patterns(field, n) {
  const alt = a => a.map(esc).join('|')
  if (field === 'mem') return [new RegExp(`(?<![\\d.,])(${alt(num(n))}) ?(GB|gigabytes)\\b`, 'i'), ...(n >= 1000 ? [new RegExp(`(?<![\\d.,])(${alt([...new Set([+(n / 1000).toFixed(2), +(n / 1000).toFixed(1)].map(String))])}) ?TB\\b(?!\\/s)`, 'i')] : [])]
  if (field === 'bw') return [new RegExp(`(?<![\\d.,])(${alt(num(n))}) ?GB\\/s`, 'i'), new RegExp(`(?<![\\d.,])(${alt([...new Set([+(n / 1000).toFixed(2), +(n / 1000).toFixed(1)].map(String))])}) ?TB\\/s`, 'i')]
  if (field === 'watts') return [new RegExp(`(?<![\\d.,])(${alt(num(n))}) ?(W|watts)\\b`, 'i'), ...(n >= 1000 ? [new RegExp(`(?<![\\d.,])${esc(String(+(n / 1000).toFixed(2)))} ?kW\\b`, 'i')] : [])]
  return []
}
// True when the figure appears within reach of the product's name on the page
export function stated(text, key, field, n, reach = 1500) {
  const near = []; let i = -1; const low = text.toLowerCase(), k = key.toLowerCase()
  while ((i = low.indexOf(k, i + 1)) !== -1) near.push(i)
  if (!near.length) return false
  return patterns(field, n).some(re => { const g = new RegExp(re.source, 'gi'); let m; while ((m = g.exec(text))) if (near.some(p => Math.abs(p - m.index) <= reach)) return true; return false })
}

export async function verifyHardware(items, prev, today) {
  const out = {}, notes = [], pages = new Map()
  const page = async u => { if (!pages.has(u)) pages.set(u, get(u, 'text').then(h => (h ? plain(h) : null), () => undefined)); return pages.get(u) }
  for (const h of items) {
    const old = prev?.[h.id], found = {}
    for (const f of ['mem', 'bw', 'watts']) if (h[f] !== undefined) found[f] = []
    for (const [si, u] of h.sources.entries()) {
      const text = await page(u)
      for (const f of Object.keys(found)) {
        // A page that could not be read keeps what it showed last time; the figure must still be the same
        if (text === undefined) { if (old?.value?.[f] === h[f] && old.found?.[f]?.includes(si)) found[f].push(si); continue }
        if (text && stated(text, h.key, f, h[f])) found[f].push(si)
      }
      if (text === null) notes.push(`${h.id} source ${si} is missing`)
    }
    const value = Object.fromEntries(Object.keys(found).map(f => [f, h[f]]))
    const unchanged = old && JSON.stringify(old.found) === JSON.stringify(found) && JSON.stringify(old.value) === JSON.stringify(value)
    out[h.id] = unchanged ? old : { checked: today, found, value, sources: h.sources }
    for (const f of Object.keys(found)) if (!found[f].length) notes.push(`${h.id} ${f} ${h[f]} not found in any source`)
  }
  return { out, notes }
}

const canon = v => Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])])) : v
export const serialize = data => JSON.stringify(canon(data), null, 1) + '\n'

async function get(url, as = 'json') {
  for (let i = 0; i < 3; i++) {
    try {
      if (!url.startsWith(HF)) await polite(url)
      const r = await fetch(url, { headers: HEAD, signal: AbortSignal.timeout(30000) })
      if ([401, 403, 404].includes(r.status)) return null
      if (r.ok) return as === 'json' ? await r.json() : await r.text()
    } catch { /* tried again below */ }
    await new Promise(r => setTimeout(r, 1500 * (i + 1)))
  }
  throw new Error(`unreachable ${url}`)
}

async function one(m, today) {
  const info = await get(`${HF}/api/models/${m.hf}?expand[]=safetensors&expand[]=cardData&expand[]=createdAt`)
  if (!info) throw new Error(`missing ${m.hf}`)
  const [tree, cfg] = await Promise.all([get(`${HF}/api/models/${m.hf}/tree/main?recursive=true`), get(`${HF}/${m.hf}/resolve/main/config.json`)])
  const r = { checked: today, source: `${HF}/${m.hf}`, ...fromConfig(cfg) }
  const st = info.safetensors ?? {}
  if (plausible.params(st.total)) r.params = st.total
  const dtypes = Object.keys(st.parameters ?? {}).sort()
  if (dtypes.length) r.precision = dtypes
  const bytes = weightBytes(tree)
  if (plausible.bytes(bytes)) r.bytes = bytes
  if (typeof info.cardData?.license === 'string') r.license = info.cardData.license
  if (info.createdAt) r.released = info.createdAt.slice(0, 10)
  // Size and weight size are checked twice when the two measurements agree. Otherwise the weight size is not published
  const ok = r.params && r.bytes ? agrees(r.bytes, st.parameters) : false
  r.twice = ok ? ['params', 'bytes'] : []
  if (ok === 'packed4') r.packed4 = true
  return r
}

export async function refresh(models, prev, today) {
  const next = { models: {} }, notes = []
  let failed = 0
  for (const m of models) {
    const old = prev.models?.[m.id]
    try {
      const r = await one(m, today)
      // A sudden change in size is more likely a fault than news. The last good value stays
      const retained = []
      if (old?.params && r.params && Math.abs(r.params - old.params) / old.params > 0.1) {
        notes.push(`${m.id} size jumped, kept the last value`)
        r.params = old.params; r.twice = []; retained.push('params')
      }
      for (const k of ['params', 'bytes', 'precision', 'license', 'released', 'context', 'experts']) {
        if (r[k] === undefined && old?.[k] !== undefined) { r[k] = old[k]; retained.push(k) }
      }
      // The public table has a single checked date for the entire row. If any value
      // was retained rather than retrieved today, do not make it look newly checked.
      if (retained.length) {
        r.checked = old.checked
        notes.push(`${m.id} retained ${retained.join(', ')}, kept its previous checked date`)
      }
      next.models[m.id] = r
    } catch (e) {
      failed++; notes.push(`${m.id} ${e.message}, kept the last values`)
      if (old) next.models[m.id] = old
    }
  }
  // A model taken out of the catalogue drops off the pages but stays on record here
  for (const [id, old] of Object.entries(prev.models ?? {})) if (!next.models[id]) next.models[id] = old
  return { next, notes, failed }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { MODELS } = await import('../content/infra-catalog.mjs')
  const today = process.env.INFRA_DATE ?? new Date().toISOString().slice(0, 10)
  const prev = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : { models: {} }
  const { next, notes, failed } = await refresh(MODELS, prev, today)
  const { HARDWARE } = await import('../content/infra-hardware.mjs')
  const hw = await verifyHardware(HARDWARE, prev.hardware, today)
  next.hardware = hw.out; notes.push(...hw.notes)
  for (const n of notes) console.log('infra:', n)
  if (failed > MODELS.length * 0.3) { console.log(`infra: ${failed} of ${MODELS.length} could not be read, the last good data stays`); process.exit(0) }
  const text = serialize(next)
  if (existsSync(OUT) && readFileSync(OUT, 'utf8') === text) console.log('infra: no change')
  else { writeFileSync(OUT, text); console.log(`infra: updated ${Object.keys(next.models).length} models`) }
}
