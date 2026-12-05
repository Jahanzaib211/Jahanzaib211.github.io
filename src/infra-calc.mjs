// Pure calculations for the AI infrastructure pages. No page code, so every formula is tested in tests/infra.test.mjs.

const DAYS_YEAR = 365, DAYS_MONTH = 365 / 12
const finite = (...v) => v.every(x => typeof x === 'number' && Number.isFinite(x))

// Running cost. Every input comes from the visitor; nothing here is a published price.
// watts      wall power while answering, idle wall power while waiting
// hours      hours switched on per day, busy is the share of those hours spent answering (0 to 1)
// pue        cooling and building overhead, 1 means none, 1.5 means half again for cooling
// tps        words written per second while busy, counted as output tokens, all users together
// price      electricity price per kWh, hw the machine's cost, years of use, upkeep per year
// api        optional, a service's price per million output tokens, for comparison
export function runCost(i) {
  const { watts, idle = 0, hours, busy, pue = 1, tps, price, hw = 0, years = 4, upkeep = 0, api } = i
  if (!finite(watts, idle, hours, busy, pue, tps, price, hw, years, upkeep)) return { error: 'Please fill every box with a number' }
  if (watts <= 0) return { error: 'Power while answering must be more than zero' }
  if (idle < 0 || idle > watts) return { error: 'Idle power must be between zero and the power while answering' }
  if (hours <= 0 || hours > 24) return { error: 'Hours per day must be more than zero and at most 24' }
  if (busy <= 0 || busy > 1) return { error: 'The busy share must be more than zero and at most all of the time' }
  if (pue < 1 || pue > 3) return { error: 'Cooling overhead must be between 1 and 3' }
  if (tps <= 0) return { error: 'Speed must be more than zero' }
  if (price < 0 || hw < 0 || upkeep < 0) return { error: 'Prices cannot be negative' }
  if (years <= 0) return { error: 'Years of use must be more than zero' }
  if (api !== undefined && api !== null && (!finite(api) || api < 0)) return { error: 'The service price cannot be negative' }
  const active = hours * busy, waiting = hours - active
  // Energy (kWh) = watts / 1000 x hours, for the busy and the idle hours, then the cooling overhead
  const kwhDay = ((watts * active + idle * waiting) / 1000) * pue
  // Output tokens per hour = tokens per second x 3600, only while busy
  const tokensDay = tps * 3600 * active
  const kwhPerMillion = (kwhDay / tokensDay) * 1e6
  const powerPerMillion = kwhPerMillion * price
  const hwPerMillion = ((hw / years + upkeep) / (tokensDay * DAYS_YEAR)) * 1e6
  const out = {
    kwhDay, kwhMonth: kwhDay * DAYS_MONTH, kwhYear: kwhDay * DAYS_YEAR,
    costDay: kwhDay * price, costMonth: kwhDay * price * DAYS_MONTH, costYear: kwhDay * price * DAYS_YEAR,
    tokensDay, tokensMonth: tokensDay * DAYS_MONTH, tokensPerKwh: tokensDay / kwhDay,
    kwhPerMillion, powerPerMillion, powerPer1000: powerPerMillion / 1000,
    hwPerMillion, totalPerMillion: powerPerMillion + hwPerMillion,
    ownYear: kwhDay * price * DAYS_YEAR + hw / years + upkeep,
  }
  if (api !== undefined && api !== null) { out.apiMonth = (out.tokensMonth / 1e6) * api; out.apiYear = (tokensDay * DAYS_YEAR / 1e6) * api; out.cheaper = out.apiYear < out.ownYear ? 'service' : 'own' }
  return out
}

// The busy share for the three labelled scenarios
export const SCENARIOS = [['Low use', 0.1], ['Normal use', 0.3], ['High use', 0.7]]

// Memory a model needs, in GB. Weights at the chosen precision plus a fifth for working memory.
// bits per number. full uses the release itself when its size is checked, otherwise 16 bits.
export const PRECISION = { full: 'As released', 8: 'Compressed to 8 bits', 4: 'Compressed to 4 bits' }
export function memNeed(f, p = 'full') {
  if (!f?.params) return null
  const weights = p === 'full' ? (f.twice?.includes('bytes') && f.bytes ? f.bytes : f.params * 2) : f.params * (Number(p) / 8)
  return (weights * 1.2) / 1e9
}

// Share of the model used for each word. Mixture of experts models use only some experts at a time.
// A rough figure that ignores shared layers, so it is used only for the speed ceiling.
export const activeShare = f => (f?.experts ? Math.min(1, (f.experts.active / f.experts.total) * 1.6) : 1)

// Fit, as a plain verdict. Room left over is what serves many users and long documents
export function fitVerdict(haveGB, needGB) {
  if (!finite(haveGB, needGB) || haveGB <= 0 || needGB <= 0) return 'unknown'
  const r = needGB / haveGB
  return r <= 0.6 ? 'roomy' : r <= 0.9 ? 'tight' : 'no'
}

// Speed ceiling in words per second for one user. Each word reads the active part of the model once,
// so memory speed divided by that size is the most it can do. Real speed is lower.
export function speedCeiling(bwGBs, f, p = 'full') {
  const need = memNeed(f, p)
  if (!finite(bwGBs) || bwGBs <= 0 || !need) return null
  return bwGBs / ((need / 1.2) * activeShare(f))
}
export const speedWord = t => (t === null ? 'unknown' : t >= 40 ? 'fast' : t >= 12 ? 'steady' : 'slow')

// The fit recommendation. Answers in, a plain setup out. Rules are simple on purpose and published on the page.
const PEOPLE = { 1: 1, 10: 10, 50: 50, 250: 250, 1000: 1000, more: 5000 }
export function recommend(a) {
  const people = PEOPLE[a.people] ?? 10, jobs = new Set(a.job ?? [])
  const why = [], prepare = []
  let setup, cls, cloud = false
  if (jobs.size && [...jobs].every(j => j === 'edge')) { setup = 'edge'; cls = ['edge', 'local'] }
  else if (a.quality === 'best') { setup = people > 250 ? 'cluster' : 'server'; cls = people > 250 ? ['frontier', 'flagship'] : ['flagship', 'efficient'] }
  else if (a.quality === 'high') { setup = people <= 10 ? 'workstation' : people <= 250 ? 'server' : 'cluster'; cls = people <= 10 ? ['team', 'local'] : ['efficient', 'team'] }
  else { setup = people <= 1 ? 'desk' : people <= 50 ? 'workstation' : people <= 1000 ? 'server' : 'cluster'; cls = people <= 50 ? ['local', 'team'] : ['team', 'efficient'] }
  if (a.quality === 'best') why.push('The best open models are very large, so they need data centre accelerators with a great deal of fast memory')
  if (people > 50) why.push('Many people at once need room in memory for every conversation, which is why the setup is larger than the model alone')
  if (people <= 10 && setup !== 'server') why.push('A small group can share one machine comfortably')
  if (jobs.has('speech') || jobs.has('image') || jobs.has('vision')) why.push('Speech, image and video models sit beside the main model and need their own share of the machine')
  if (a.data === 'building') why.push('Your data must stay in your building, so the setup runs on your own premises with nothing sent outside')
  if (a.data === 'country') why.push('Your data must stay in your country, so a private cloud or a rented data centre in your country also works')
  // Honest about renting. Without space and without a data rule, renting is often the better start
  if (a.place === 'none' && a.data !== 'building') { cloud = true; why.push('With no space and no rule that data stays on site, renting capacity or using a private service is usually the better start. We will say so in the assessment') }
  if (a.place === 'none' && a.data === 'building') prepare.push('Your data must stay on site but there is no space yet, so the first step is a small room with power and cooling')
  if ((setup === 'server' || setup === 'cluster') && a.place === 'desk') prepare.push('This size of setup does not belong in an office. It needs a server room or rented data centre space')
  if (setup === 'server' || setup === 'cluster') prepare.push('Dedicated power and cooling, often several kilowatts per server')
  if (setup === 'workstation') prepare.push('A normal office socket, or a dedicated circuit for a multi card workstation, and some noise')
  if (setup === 'desk' || setup === 'edge') prepare.push('No special room, a normal socket is enough')
  return { setup, cls, cloud, why, prepare, people }
}

export const SETUP = {
  edge: 'A small AI device on site',
  desk: 'A desk machine with a graphics card or large unified memory',
  workstation: 'A professional workstation with one to four accelerators',
  server: 'A data centre server with four to eight accelerators',
  cluster: 'Several data centre servers working together',
}

// Working memory for each conversation in progress, a rule of thumb stated on the page.
// Real figures depend on the model and the length of the conversation.
export const PER_CONVERSATION_GB = 1
// Share of the speed ceiling reached in practice. Dense calibrated against our own measurement, about four fifths.
// Mixture of experts models reach much less, so a cautious share is used.
export const EFFICIENCY = { dense: 0.75, moe: 0.3 }
export const realSpeed = (t, f) => (t === null || t === undefined ? null : t * (f?.experts ? EFFICIENCY.moe : EFFICIENCY.dense))

// How a machine is counted. Data centre chips go eight to a server, cards up to four to a workstation,
// whole systems such as a DGX server or a Mac Studio count as one each.
export const unitOf = x => (x.tier === 'server' && !x.id.startsWith('dgx-') ? 'chip' : x.kind === 'gpu' ? 'card' : 'system')
const LIMIT = { edge: { system: 1, card: 1 }, desk: { system: 1, card: 2 }, workstation: { system: 2, card: 4 }, server: { chip: 16, system: 2 }, cluster: { chip: 128, system: 16 } }
export function plan(x, needGB, people, setup) {
  if (!x?.mem || !finite(needGB) || needGB <= 0) return null
  const u = unitOf(x), max = LIMIT[setup]?.[u] ?? 0, total = needGB + Math.max(0, people) * PER_CONVERSATION_GB
  for (let n = u === 'chip' ? 8 : 1; n <= max; n += u === 'chip' ? 8 : 1) if (fitVerdict(x.mem * n, total) !== 'no') return { n, unit: u, servers: u === 'chip' ? n / 8 : u === 'system' ? n : 1, mem: x.mem * n, watts: x.watts ? x.watts * n : null, total }
  return null
}
