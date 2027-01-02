// Builds the two AI infrastructure pages from content/infra-*.mjs and content/infra-facts.json.
// Only figures that passed the checks in scripts/infra-refresh.mjs are published. English only for now.
import { readFileSync } from 'node:fs'
import { MODELS, CLASSES } from '../content/infra-catalog.mjs'
import { HARDWARE, TIERS, KINDS } from '../content/infra-hardware.mjs'
import { INTEL, SOURCING, ASK, REQUEST } from '../content/infra-pages.mjs'
import { SETUP, PER_CONVERSATION_GB } from '../src/infra-calc.mjs'
import { MEASURED } from '../content/infra-measured.mjs'

const FACTS = JSON.parse(readFileSync(new URL('../content/infra-facts.json', import.meta.url), 'utf8'))
const h = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const long = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

// Plain words for numbers and licences
export const size = n => (n >= 1e12 ? `${+(n / 1e12).toFixed(2)} trillion` : n >= 1e9 ? `${+(n / 1e9).toFixed(n < 1e10 ? 1 : 0)} billion` : `${Math.round(n / 1e6)} million`)
export const gb = n => (n >= 1000 ? `${+(n / 1000).toFixed(2)} TB` : `${+n.toFixed(n < 10 ? 1 : 0)} GB`)
export const speed = n => (n >= 1000 ? `${+(n / 1000).toFixed(2)} TB per second` : `${+n.toFixed(1)} GB per second`)
export const power = n => (n >= 1000 ? `${+(n / 1000).toFixed(1)} kW` : `${n} W`)
export function licence(l) {
  if (!l) return ['Licence not stated, check before use', 'warn']
  if (/^(apache-2\.0|mit|bsd.*|openrail.*)$/i.test(l)) return ['Open licence, commercial use allowed', 'ok']
  if (/nc/i.test(l)) return ['Non commercial use only', 'no']
  return ['Custom licence, read it before commercial use', 'warn']
}
const ST = { twice: ['Checked twice', 'ok'], maker: ['Maker’s figure', 'info'], indep: ['Independent source', 'info'], none: ['Not verified', 'warn'] }
const status = found => (!found?.length ? 'none' : found.length >= 2 ? 'twice' : found[0] === 0 ? 'maker' : 'indep')
const host = u => new URL(u).host.replace(/^www\./, '').replace(/^en\.wikipedia\.org$/, 'Wikipedia')

// The published record of every model and machine. This is what the pages and their scripts read
export function published() {
  const models = MODELS.map(m => {
    const f = FACTS.models[m.id] ?? {}, two = f.twice ?? []
    return { id: m.id, name: m.name, maker: m.maker, cls: m.cls, use: m.use, job: m.job, params: f.params ?? null, bytes: two.includes('bytes') ? f.bytes : null, twice: two, experts: f.experts ?? null, context: f.context ?? null, licence: f.license ?? null, released: f.released ?? null, checked: f.checked ?? null, source: f.source ?? `https://huggingface.co/${m.hf}` }
  })
  const hardware = HARDWARE.map(x => {
    const f = FACTS.hardware?.[x.id] ?? { found: {} }, out = { id: x.id, name: x.name, maker: x.maker, kind: x.kind, tier: x.tier, checked: f.checked ?? null, sources: x.sources, st: {} }
    for (const k of ['mem', 'bw', 'watts']) if (x[k] !== undefined) { const s = status(f.found?.[k]); out.st[k] = s; out[k] = s === 'none' ? null : x[k] }
    return out
  })
  return { models, hardware }
}

const pill = ([t, c]) => `<span class="ip ip-${c}">${t}</span>`
const fig = (v, st, fmt) => (v === null || v === undefined ? `<span class="nv">Not verified</span>` : `${fmt(v)} ${pill(ST[st])}`)

function modelTable(models) {
  return Object.entries(CLASSES).map(([k, c]) => {
    const rows = models.filter(m => m.cls === k)
    if (!rows.length) return ''
    return `<section class="ix-class" id="class-${k}"><h3>${c.name}</h3><p>${c.what}</p><div class="ix-scroll" tabindex="0" role="region" aria-label="${c.name} models"><table class="ix-table"><thead><tr><th scope="col">Model</th><th scope="col">Good for</th><th scope="col">Size</th><th scope="col">Works like</th><th scope="col">Licence</th><th scope="col">Checked</th></tr></thead><tbody>${rows.map(m => `<tr data-job="${m.job.join(' ')}"><th scope="row">${h(m.name)}<small>${h(m.maker)}</small></th><td>${h(m.use)}</td><td>${m.params ? `${size(m.params)} ${pill(ST[m.twice.includes('params') ? 'twice' : 'maker'])}` : '<span class="nv">Not verified</span>'}${m.bytes ? `<small>${gb(m.bytes / 1e9)} as released</small>` : ''}</td><td>${m.experts ? `Uses ${m.experts.active} of ${m.experts.total} experts per token, so it answers faster than its size suggests` : 'Uses all of its weights for each token'}${m.context ? `<small>Reads up to ${m.context.toLocaleString('en-US')} tokens at once</small>` : ''}</td><td>${pill(licence(m.licence))}</td><td>${m.checked ? `<a href="${h(m.source)}" rel="noopener" target="_blank">${long(m.checked)}</a>` : 'Not verified'}</td></tr>`).join('')}</tbody></table></div></section>`
  }).join('')
}

function hardwareTable(hw) {
  return Object.entries(TIERS).map(([k, t]) => {
    const rows = hw.filter(x => x.tier === k)
    if (!rows.length) return ''
    return `<section class="ix-class"><h3>${t.name}</h3><p>${t.where}</p><div class="ix-scroll" tabindex="0" role="region" aria-label="${t.name} machines"><table class="ix-table"><thead><tr><th scope="col">Machine</th><th scope="col">Type</th><th scope="col">Memory</th><th scope="col">Memory speed</th><th scope="col">Power</th><th scope="col">Sources</th></tr></thead><tbody>${rows.map(x => `<tr><th scope="row">${h(x.name)}<small>${h(x.maker)}</small></th><td>${KINDS[x.kind]}</td><td>${fig(x.mem, x.st.mem, gb)}</td><td>${x.st.bw ? fig(x.bw, x.st.bw, speed) : '<span class="nv">Not verified</span>'}</td><td>${x.st.watts ? fig(x.watts, x.st.watts, power) : '<span class="nv">Not verified</span>'}</td><td>${x.sources.map(u => `<a href="${h(u.replace('/api/rest_v1/page/html/', '/wiki/'))}" rel="noopener" target="_blank">${host(u)}</a>`).join(' ')}${x.checked ? `<small>${long(x.checked)}</small>` : ''}</td></tr>`).join('')}</tbody></table></div></section>`
  }).join('')
}

const opt = (v, t, sel) => `<option value="${h(v)}"${sel ? ' selected' : ''}>${h(t)}</option>`

// The categories of a page, kept in view while reading, with the other page one step away
const sub = (items, [href, label]) => `<nav class="ix-sub" aria-label="On this page"><div class="wrap"><ul>${items.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ul><a class="ix-sub-other" href="${href}">${label}</a></div></nav>`
export function infraPages({ page, mail }) {
  const data = published(), pub = JSON.stringify({ ...data, classes: CLASSES, tiers: TIERS, kinds: KINDS, setup: SETUP, request: REQUEST }).replace(/</g, '\\u003c')
  const embed = `<script type="application/json" id="infra-data">${pub}</script>`
  const latest = [...data.models.map(m => m.checked), ...data.hardware.map(x => x.checked)].filter(Boolean).sort().at(-1)
  const sel = data.hardware.filter(x => x.mem)
  const I = INTEL, S = SOURCING

  const intel = `<main id="main" class="ix">${embed}
<section class="ix-hero"><div class="wrap"><p class="ix-kicker">Independent and evidence led</p><h1>${I.h1}</h1><p class="lead">${I.lead}</p><div class="row"><a class="btn" href="/${S.path}">${I.next.go}</a><a class="link" href="#checker">${I.checker.h}</a></div>${latest ? `<p class="ix-asof">Data checked ${long(latest)}. ${data.models.length} models and ${data.hardware.length} machines.</p>` : ''}</div></section>
${sub([['chips', 'Chips'], ['memory', 'Memory'], ['checker', 'Will it run'], ['costs', 'Running costs'], ['models', 'Models'], ['hardware', 'Machines'], ['measured', 'Measured by us'], ['method', 'How we check']], ['/ai-infrastructure-sourcing/', 'Get it built'])}
<section class="ix-band" id="chips"><div class="wrap"><h2>${I.chips.h}</h2><ul class="ix-cards">${I.chips.items.map(([t, p]) => `<li><b>${t}</b><p>${p}</p></li>`).join('')}</ul></div></section>
<section id="memory"><div class="wrap ix-two"><div><h2>${I.memory.h}</h2></div><div>${I.memory.p.map(p => `<p>${p}</p>`).join('')}</div></div></section>
<section class="ix-band" id="checker"><div class="wrap"><h2>${I.checker.h}</h2><p class="lead">${I.checker.p}</p>
<form class="ix-tool" id="ix-check" novalidate><div class="ix-grid">
<label>Model<select name="model">${Object.entries(CLASSES).map(([k, c]) => `<optgroup label="${c.name}">${data.models.filter(m => m.cls === k && m.params).map(m => opt(m.id, m.name, m.id === 'gpt-oss-120b')).join('')}</optgroup>`).join('')}</select></label>
<label>Machine<select name="hw">${Object.entries(TIERS).map(([k, t]) => `<optgroup label="${t.name}">${sel.filter(x => x.tier === k).map(x => opt(x.id, x.name, x.id === 'h200-sxm')).join('')}</optgroup>`).join('')}</select></label>
<label>How many<select name="n">${[1, 2, 4, 8, 16, 32].map(n => opt(n, n === 1 ? 'One' : `${n} together`, n === 1)).join('')}</select></label>
<label>Precision<select name="p">${opt('full', 'As released', true)}${opt('8', 'Compressed to 8 bits')}${opt('4', 'Compressed to 4 bits')}</select></label>
</div><output class="ix-out" id="ix-check-out" aria-live="polite"><noscript>This check needs JavaScript. The tables below list every figure.</noscript></output></form></div></section>
<section id="costs"><div class="wrap"><h2>${I.costs.h}</h2><p class="lead">${I.costs.p}</p>
<form class="ix-tool" id="ix-cost" novalidate><div class="ix-grid">
<label>Power while answering, watts<input name="watts" type="number" inputmode="decimal" min="1" step="any" value="1000"></label>
<label>Power while waiting, watts<input name="idle" type="number" inputmode="decimal" min="0" step="any" value="250"></label>
<label>Hours switched on per day<input name="hours" type="number" inputmode="decimal" min="1" max="24" step="any" value="24"></label>
<label>Output tokens per second, all users<input name="tps" type="number" inputmode="decimal" min="1" step="any" value="500"></label>
<label>Cooling overhead<select name="pue">${opt('1', 'None, an office')}${opt('1.3', 'Some, a server room', true)}${opt('1.6', 'High, an older room')}</select></label>
<label>Electricity price per kWh<input name="price" type="number" inputmode="decimal" min="0" step="any" value="0.15"></label>
<label>Machine cost, optional<input name="hw" type="number" inputmode="decimal" min="0" step="any" value="0"></label>
<label>Years of use<input name="years" type="number" inputmode="decimal" min="1" step="any" value="4"></label>
<label>Upkeep per year, optional<input name="upkeep" type="number" inputmode="decimal" min="0" step="any" value="0"></label>
<label>A service price per million output tokens, to compare<input name="api" type="number" inputmode="decimal" min="0" step="any" placeholder="Leave empty to skip"></label>
</div><p class="ix-note">A token is a unit of text used by the model, not a word. Tokens can include words, parts of words or punctuation and conversion varies by language and model. All calculations and prices here use output tokens. Providers may also charge for input tokens, which this comparison excludes. Prices are in your own currency.</p><output class="ix-out" id="ix-cost-out" aria-live="polite"><noscript>The calculator needs JavaScript.</noscript></output></form></div></section>
<section class="ix-band" id="models"><div class="wrap"><h2>${I.models.h}</h2><p class="lead">${I.models.p}</p>
<div class="opts ix-filter" role="group" aria-label="Show models good for">${[['all', 'All'], ['chat', 'Answering'], ['docs', 'Documents'], ['code', 'Software'], ['agents', 'Tasks'], ['vision', 'Images'], ['speech', 'Speech'], ['search', 'Search'], ['image', 'Making images'], ['video', 'Video']].map(([k, t], i) => `<button type="button" data-f="${k}" aria-pressed="${i === 0}">${t}</button>`).join('')}</div>
${modelTable(data.models)}</div></section>
<section id="hardware"><div class="wrap"><h2>${I.hardware.h}</h2><p class="lead">${I.hardware.p}</p>${hardwareTable(data.hardware)}</div></section>
<section id="measured"><div class="wrap"><h2>Measured by us</h2><p class="lead">Results from our own machine, labelled with exactly what ran and how many times. We add a result only after running it ourselves.</p><ul class="ix-cards">${MEASURED.map(x => `<li><b>${h(x.model)}</b><p>${h(x.configuration)}. ${h(x.machine)}. ${h(x.runtime)}.</p><dl class="ix-dl">${x.results.map(([k, v]) => `<div><dt>${h(k)}</dt><dd>${h(v)}</dd></div>`).join('')}</dl><p>${h(x.lesson)}</p><p class="ix-note">${x.runs === 1 ? 'One run' : `${x.runs} runs`}, ${long(x.date)}. ${x.runs === 1 ? 'It will be repeated before it counts as checked twice.' : ''} <a href="${h(x.source)}" rel="noopener" target="_blank">Read the benchmark report</a>.</p></li>`).join('')}</ul></div></section>
<section class="ix-band" id="method"><div class="wrap"><h2>${I.method.h}</h2><ul class="ix-list">${I.method.items.map(x => `<li>${x}</li>`).join('')}</ul><p class="ix-note">Fit allows a fifth more memory than the model itself, and about ${PER_CONVERSATION_GB} GB more for each conversation in progress. Speed is memory speed divided by the part of the model read for each token, then reduced by illustrative factors, three quarters for ordinary models and three tenths for models that use only some experts per token. These factors are assumptions, not a measured speed guarantee. We name no partners, and figures are not endorsements.</p></div></section>
<section class="ix-next"><div class="wrap"><a class="cli-entry" href="/ai-infrastructure/cli/"><img width="36" height="36" alt="" src="/brand/alx-cli-mark.svg">ALX CLI ↗</a><h2>${I.next.h}</h2><p class="lead">${I.next.p}</p><div class="row"><a class="btn" href="/${S.path}#fit">${I.next.go}</a><a class="link" href="${mail('AI infrastructure assessment')}" data-lead="${REQUEST.assessment}">Ask for an assessment</a></div></div></section>
</main>`

  const sourcing = `<main id="main" class="ix">${embed}
<section class="ix-hero"><div class="wrap"><p class="ix-kicker">Sourcing and deployment</p><h1>${S.h1}</h1><p class="lead">${S.lead}</p><div class="row"><a class="btn" href="#fit">${S.fit.h}</a><a class="link" href="/${I.path}">Learn how it works first</a></div></div></section>
${sub([['fit', 'Find your setup'], ['deliver', 'What we deliver'], ['steps', 'How it works'], ['ways', 'Ways to buy']], ['/ai-infrastructure-intelligence/', 'Understand the technology'])}
<section class="ix-band" id="fit"><div class="wrap"><h2>${S.fit.h}</h2><p class="lead">${S.fit.p}</p>
<form class="ix-tool ix-fit" id="ix-fit" novalidate>${ASK.map((q, i) => `<fieldset class="ix-q" data-q="${q.id}"><legend><span>${i + 1}</span>${q.q}</legend><div class="ix-chips">${q.a.map(([v, t]) => `<label><input type="${q.multi ? 'checkbox' : 'radio'}" name="${q.id}" value="${v}"><span>${t}</span></label>`).join('')}</div></fieldset>`).join('')}
<output class="ix-out ix-rec" id="ix-fit-out" aria-live="polite"><noscript>The recommendation needs JavaScript. You can still <a href="${mail('AI infrastructure sourcing')}">send us a request by email</a>.</noscript></output></form></div></section>
<section id="deliver"><div class="wrap"><h2>${S.deliver.h}</h2><ul class="ix-cards">${S.deliver.items.map(([t, p]) => `<li><b>${t}</b><p>${p}</p></li>`).join('')}</ul></div></section>
<section class="ix-band" id="steps"><div class="wrap"><h2>${S.steps.h}</h2><ol class="steps ix-steps">${S.steps.items.map(([t, p]) => `<li><b>${t}</b>${p}</li>`).join('')}</ol></div></section>
<section id="ways"><div class="wrap"><h2>${S.ways.h}</h2><ul class="ix-cards ix-ways">${S.ways.items.map(([t, p]) => `<li><b>${t}</b><p>${p}</p></li>`).join('')}</ul><p class="ix-note">${S.ways.note}</p></div></section>
<section class="ix-next"><div class="wrap"><a class="cli-entry" href="/ai-infrastructure/cli/"><img width="36" height="36" alt="" src="/brand/alx-cli-mark.svg">ALX CLI ↗</a><h2>${S.cta.h}</h2><p class="lead">${S.cta.p}</p><div class="row"><a class="btn" href="${mail('AI infrastructure sourcing')}" data-lead="${REQUEST.sourcing}">${S.cta.go}</a><a class="link" href="/${I.path}#models">See the models and machines</a></div></div></section>
</main>`

  return [
    [I.path, page('en', I.path, I.title, I.desc, intel, { alt: false, here: 'infra', extra: [{ '@type': 'Dataset', name: 'Open AI models and AI hardware, checked figures', description: I.models.p, creator: { '@id': 'https://alilabsx.com/#org' }, dateModified: latest, isAccessibleForFree: true, inLanguage: 'en' }] })],
    [S.path, page('en', S.path, S.title, S.desc, sourcing, { alt: false, here: 'infra', extra: [{ '@type': 'Service', name: 'AI infrastructure sourcing and deployment', provider: { '@id': 'https://alilabsx.com/#org' }, areaServed: 'Worldwide', description: S.desc }] })],
  ]
}
