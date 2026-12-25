// The AI infrastructure pages. The checker, the running cost calculator, the model filter and the fit questions.
// Everything reads the published figures embedded in the page, so it works with no server at all.
import { runCost, SCENARIOS, memNeed, fitVerdict, speedCeiling, speedWord, recommend, realSpeed, plan, PER_CONVERSATION_GB, type Facts } from './infra-calc.mjs'

type Model = Facts & { id: string; name: string; maker: string; cls: string; use: string; job: string[]; licence: string | null }
type Hw = { id: string; name: string; maker: string; kind: string; tier: string; mem: number | null; bw: number | null; watts: number | null; st: Record<string, string> }
type Data = { models: Model[]; hardware: Hw[]; classes: Record<string, { name: string; what: string }>; setup: Record<string, string>; request: Record<string, string> }

const D: Data = JSON.parse(document.getElementById('infra-data')!.textContent!)
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const num = (n: number, d = 0) => n.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: 0 })
const money = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: n < 10 ? 2 : 0, maximumFractionDigits: n < 10 ? 4 : 0 })
const gb = (n: number) => (n >= 1000 ? `${num(n / 1000, 2)} TB` : `${num(n, n < 10 ? 1 : 0)} GB`)
const ST: Record<string, string> = { twice: 'checked twice', maker: 'the maker’s figure', indep: 'from an independent source', none: 'not verified' }
const ask = (req: string, story: string, label: string) => `<div class="row ix-send"><a class="btn" href="mailto:Jahanzaib@alilabsx.com?subject=${encodeURIComponent(req)}" data-lead="${esc(req)}" data-story="${esc(story)}">${label}</a></div>`

// Will it run
const check = document.querySelector<HTMLFormElement>('#ix-check')
if (check) {
  const out = check.querySelector<HTMLElement>('output')!
  const draw = () => {
    const f = new FormData(check), m = D.models.find(x => x.id === f.get('model')), x = D.hardware.find(y => y.id === f.get('hw'))
    const n = Number(f.get('n') ?? 1), p = String(f.get('p') ?? 'full')
    if (!m || !x || !x.mem) { out.innerHTML = '<p>Pick a model and a machine.</p>'; return }
    const need = memNeed(m, p)!, have = x.mem * n, v = fitVerdict(have, need)
    const t = x.bw ? realSpeed(speedCeiling(x.bw * n, m, p), m) : null, w = speedWord(t)
    const head = { roomy: 'Fits with room to spare', tight: 'Fits, with little room left for many users or long documents', no: 'Does not fit', unknown: 'Cannot tell' }[v]
    let more = ''
    if (v === 'no') {
      const k = [2, 4, 8, 16, 32, 64, 128].find(c => c > n && fitVerdict(x.mem! * c, need) !== 'no')
      const q = p !== '4' && fitVerdict(have, memNeed(m, '4')!) !== 'no'
      more = `<p>${k ? `About ${k} of these together would hold it. ` : ''}${q ? 'Compressed to 4 bits it would fit on this setup, with some loss of quality.' : ''}</p>`
    }
    const speedText = t === null ? 'Memory speed is not verified for this machine, so speed is not estimated.' : { fast: 'Answers quickly for one person.', steady: 'Answers at a steady reading pace for one person.', slow: 'Answers slowly. Fine for overnight work, frustrating for chat.', unknown: '' }[w] + ` Up to about ${num(t, 0)} output tokens per second for one person, a rough estimate.`
    out.innerHTML = `<div class="ix-verdict ix-${v}"><b>${head}</b><p>${esc(m.name)} needs about ${gb(need)} including working memory. ${n > 1 ? `${n} ${esc(x.name)} together have` : `The ${esc(x.name)} has`} ${gb(have)}, ${ST[x.st.mem]}.</p>${more}<p>${v === 'no' ? '' : speedText}</p><p class="ix-note">An estimate from checked figures, not a measurement.${m.experts ? ' This model uses only some of its experts per token, which is why it can be faster than its size suggests.' : ''}</p></div>${ask(D.request.assessment, `Will ${m.name} run on ${n} ${x.name}, ${p === 'full' ? 'as released' : `compressed to ${p} bits`}. The page estimated ${head.toLowerCase()}, about ${gb(need)} needed and ${gb(have)} available.`, 'Ask us to confirm this')}`
  }
  check.addEventListener('change', draw); draw()
}

// Running cost
const cost = document.querySelector<HTMLFormElement>('#ix-cost')
if (cost) {
  const out = cost.querySelector<HTMLElement>('output')!
  const val = (k: string) => { const s = String(new FormData(cost).get(k) ?? '').trim(); return s === '' ? undefined : Number(s) }
  const draw = () => {
    const base = { watts: val('watts')!, idle: val('idle') ?? 0, hours: val('hours')!, pue: val('pue') ?? 1, tps: val('tps')!, price: val('price')!, hw: val('hw') ?? 0, years: val('years') ?? 4, upkeep: val('upkeep') ?? 0, api: val('api') ?? null }
    const rows = SCENARIOS.map(([label, busy]) => [label, runCost({ ...base, busy })] as const)
    const bad = rows.find(([, r]) => r.error)
    if (bad) { out.innerHTML = `<p class="ix-err" role="alert">${esc(bad[1].error!)}</p>`; return }
    const line = (t: string, f: (r: any) => string) => `<tr><th scope="row">${t}</th>${rows.map(([, r]) => `<td>${f(r)}</td>`).join('')}</tr>`
    const normal = rows[1][1]
    out.innerHTML = `<div class="ix-scroll" tabindex="0" role="region" aria-label="Running cost"><table class="ix-table ix-cost"><thead><tr><th scope="col"></th>${rows.map(([l, ], i) => `<th scope="col">${l}<small>busy ${[10, 30, 70][i]} percent of the time</small></th>`).join('')}</tr></thead><tbody>
${line('Energy per month', r => `${num(r.kwhMonth, 0)} kWh`)}
${line('Electricity per month', r => money(r.costMonth))}
${line('Output tokens per month', r => `${num(r.tokensMonth / 1e6, 1)} million`)}
${line('Energy per million output tokens', r => `${num(r.kwhPerMillion, 2)} kWh`)}
${line('Electricity per million output tokens', r => money(r.powerPerMillion))}
${line('Machine and upkeep per million output tokens', r => (base.hw || base.upkeep ? money(r.hwPerMillion) : 'Not entered'))}
${line('Total per million output tokens', r => money(r.totalPerMillion))}
${base.api !== null ? line('A service for the same output tokens, per year', r => `${money(r.apiYear)}<small>${r.cheaper === 'service' ? 'The service is cheaper at this use' : 'Owning is cheaper at this use'}</small>`) : ''}
</tbody></table></div><p class="ix-note">Owning gets cheaper the busier the machine is. If your use is low, renting or a service may cost less, and we will tell you so.</p>${ask(D.request.costs, `Running cost check. ${base.watts} W busy, ${base.idle} W idle, ${base.hours} hours a day, ${base.tps} output tokens per second, electricity ${base.price} per kWh, cooling ${base.pue}. At normal use the page estimated ${num(normal.kwhMonth, 0)} kWh a month and ${money(normal.powerPerMillion)} of electricity per million output tokens.`, 'Send these numbers to us')}`
  }
  cost.addEventListener('input', draw); draw()
}

// Model filter
for (const g of document.querySelectorAll<HTMLElement>('.ix-filter')) g.addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-f]'); if (!b) return
  for (const x of g.querySelectorAll('button')) x.setAttribute('aria-pressed', String(x === b))
  const f = b.dataset.f!
  for (const tr of document.querySelectorAll<HTMLElement>('#models tr[data-job]')) tr.hidden = f !== 'all' && !tr.dataset.job!.split(' ').includes(f)
  for (const s of document.querySelectorAll<HTMLElement>('#models .ix-class')) s.hidden = !s.querySelector('tr[data-job]:not([hidden])')
})

// Find what fits you
const fit = document.querySelector<HTMLFormElement>('#ix-fit')
if (fit) {
  const out = fit.querySelector<HTMLElement>('output')!
  const label = (q: string, v: string) => fit.querySelector<HTMLInputElement>(`input[name="${q}"][value="${v}"]`)?.nextElementSibling?.textContent ?? v
  const draw = () => {
    const f = new FormData(fit), a: Record<string, any> = { job: f.getAll('job').map(String) }
    for (const k of ['people', 'data', 'quality', 'place', 'when']) a[k] = f.get(k) ?? undefined
    const missing = ['people', 'data', 'quality', 'place'].filter(k => !a[k]).length + (a.job.length ? 0 : 1)
    if (missing) { out.innerHTML = `<p class="ix-wait">${missing === 5 ? 'Your recommendation appears here as you answer.' : `${missing} more ${missing === 1 ? 'answer' : 'answers'} for a recommendation.`}</p>`; return }
    const r = recommend(a)
    const models = D.models.filter(m => r.cls.includes(m.cls) && m.params && (a.job.includes('edge') || a.job.some((j: string) => m.job.includes(j)))).sort((x, y) => r.cls.indexOf(x.cls) - r.cls.indexOf(y.cls) || ((y.twice?.length ?? 0) - (x.twice?.length ?? 0))).slice(0, 5)
    const tiers = { edge: ['edge'], desk: ['desk'], workstation: ['workstation', 'desk'], server: ['server'], cluster: ['server'] }[r.setup]!
    const big = r.setup === 'server' || r.setup === 'cluster', lead = models[0], need = lead ? memNeed(lead, big ? 'full' : '4') : null
    const machines = need ? D.hardware.filter(x => tiers.includes(x.tier) && x.mem).map(x => ({ x, pl: plan(x, need, r.people, r.setup) })).filter(m => m.pl).sort((a, b) => a.pl!.servers - b.pl!.servers || a.pl!.n - b.pl!.n).slice(0, 4) : []
    const named = (x: Hw, pl: NonNullable<ReturnType<typeof plan>>) => pl.unit === 'chip' ? (pl.servers === 1 ? `One server with 8 \u00d7 ${x.name}` : `${pl.servers} servers, each with 8 \u00d7 ${x.name}`) : pl.unit === 'card' ? (pl.n > 1 ? `${pl.n} \u00d7 ${x.name} in one workstation` : x.name) : pl.n > 1 ? `${pl.n} \u00d7 ${x.name}` : x.name
    const story = `Find what fits. ${['job', 'people', 'data', 'quality', 'place', 'when'].map(k => (Array.isArray(a[k]) ? a[k] : a[k] ? [a[k]] : []).map((v: string) => label(k, v)).join(' and ')).filter(Boolean).join('. ')}. The page suggested ${D.setup[r.setup].toLowerCase()}${lead ? `, for example with ${lead.name}` : ''}.`
    out.innerHTML = `<div class="ix-verdict ix-roomy"><span class="ix-kicker">Your first recommendation</span><b>${r.cloud ? 'Start by renting, then own when use grows' : esc(D.setup[big && machines.length && machines[0].pl!.servers > 1 ? 'cluster' : r.setup])}</b>
<ul class="ix-list">${r.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul>
${models.length ? `<h3>Open models that suit this</h3><ul class="ix-mini">${models.map(m => `<li><b>${esc(m.name)}</b><span>${esc(m.maker)}, ${esc(m.use)}</span></li>`).join('')}</ul>` : ''}
${!r.cloud && machines.length ? `<h3>Machines that could do it</h3><p class="ix-note">Sized for ${esc(lead!.name)} ${big ? 'as released' : 'compressed to 4 bits'}, about ${gb(need!)}, plus about ${PER_CONVERSATION_GB} GB for each of ${num(r.people)} conversations at once.</p><ul class="ix-mini">${machines.map(({ x, pl }) => `<li><b>${esc(named(x, pl!))}</b><span>${esc(x.maker)}, ${gb(pl!.mem)} of memory${pl!.watts ? `, ${pl!.unit === 'system' ? 'the whole system' : 'the accelerators alone'} about ${pl!.watts >= 1000 ? `${num(pl!.watts / 1000, 1)} kW` : `${num(pl!.watts)} W`} at full power` : ''}</span></li>`).join('')}</ul>` : ''}
${r.prepare.length ? `<h3>What to prepare</h3><ul class="ix-list">${r.prepare.map(w => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}
<p class="ix-note">A first view from your answers and checked figures. We confirm it in an assessment before anything is bought.</p></div>${ask(D.request.fit, story, 'Send this to an engineer')}`
  }
  fit.addEventListener('change', draw); draw()
}

// The category bar marks the part of the page being read
const bar = [...document.querySelectorAll<HTMLAnchorElement>('.ix-sub li a')]
if (bar.length && 'IntersectionObserver' in window) {
  const nav = bar[0].closest('nav')!
  const picker = document.createElement('select')
  const label = nav.getAttribute('aria-label')!
  picker.setAttribute('aria-label', label)
  picker.add(new Option(label, ''))
  picker.options[0].disabled = true
  for (const link of bar) picker.add(new Option(link.textContent!, link.hash))
  picker.addEventListener('change', () => {
    const section = document.getElementById(picker.value.slice(1))
    if (!section) return
    location.hash = picker.value
    section.tabIndex = -1
    section.focus({ preventScroll: true })
  })
  nav.querySelector('.wrap')!.prepend(picker)
  const seen = new Set<string>()
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) seen.add(entry.target.id)
      else seen.delete(entry.target.id)
    }
    const current = bar.find(link => seen.has(link.hash.slice(1)))
    if (document.activeElement !== picker) picker.value = current?.hash ?? ''
    for (const link of bar) {
      if (link === current) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    }
  }, { rootMargin: '-140px 0px -35% 0px' })
  for (const link of bar) {
    const section = document.getElementById(link.hash.slice(1))
    if (section) observer.observe(section)
  }
}
