import {cliPage, cli, deb} from '../content/cli.mjs'
import {createHash} from 'node:crypto'
import { copy, pricing, examples, solutionWork, problemHeading, rates, discovery, rateSheet, rateSchema, rateSummary } from '../content/astra-v2.mjs'
import { subjects, reading, demoAction } from '../content/reading.mjs'
import paths, { tasks, finder } from '../content/paths.mjs'
// Builds every page in every language from content/*.mjs
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs'
import SOL, { SLUGS, UI } from '../content/solutions.mjs'
import INS from '../content/insights.mjs'
import IC from '../content/icons.mjs'
import PI from '../content/pages-i18n.mjs'
import CO from '../content/consent.mjs'
import { apiOrigin } from '../src/api.mjs'
import { execSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { infraPages } from './infra-pages.mjs'
import * as ON from '../content/open-numbers.mjs'
import { NAV as MENU, SHORTCUTS, AI_LINKS, THEMES } from '../content/nav.mjs'
import MX, { MORE, NAMES, FORMS } from '../content/products-more.mjs'
// The site's look, chosen in ALX Ops. An unknown value falls back to the classic look
const THEME = (() => { try { const v = JSON.parse(readFileSync('content/theme.json', 'utf8')).theme; return THEMES.includes(v) ? v : 'classic' } catch { return 'classic' } })()
const L = ['en', 'ar', 'ur', 'zh'], T = {}
for (const l of L) { const t = T[l] = (await import(`../content/${l}.mjs`)).default; Object.assign(t.p, MX[l].p); Object.assign(t.st, MX[l].st); t.js = { ...t.js, px: MX[l].px }; t.founder = { ...t.founder, fh: MX[l].fh, f: [...t.founder.f.slice(0, 4), ...MX[l].f] } }
// The first four keep their place, the later products follow
const P = ['nova-bots', 'nova', 'loco', 'storeloom', ...MORE], N = { 'nova-bots': 'NOVA BOTS', nova: 'NOVA', loco: 'LOCO', storeloom: 'STORELOOM', ...NAMES }
const FORM = { 'nova-bots': 'bots', nova: 'nova', loco: 'loco', storeloom: 'storeloom', ...FORMS }
const VISIT = { 'nova-bots': 'https://bots.alilabsx.com/', nova: 'https://nova.alilabsx.com/' }
const CODE = { 'nova-bots': 'https://github.com/Ali-Labs-X/nova-bots', nova: 'https://github.com/Ali-Labs-X/nova', loco: 'https://github.com/Ali-Labs-X/loco' }
const root = l => (l === 'en' ? '/' : `/${l}/`), H = 'https://alilabsx.com', mail = s => `mailto:Jahanzaib@alilabsx.com?subject=${encodeURIComponent(s)}`
// The policy allows exactly the origin the page will call
const API = apiOrigin(process.env.VITE_LEAD_API)
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const ic = (body, c = '') => `<svg class="ic${c ? ' ' + c : ''}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`
const digest = createHash('sha256').update(readFileSync('public/downloads/'+deb)).digest('hex')
if (readFileSync('public/downloads/'+deb+'.sha256','utf8').trim() !== digest+'  '+deb) throw new Error('CLI checksum mismatch')
const ORG = { '@type': 'Organization', '@id': H + '/#org', name: 'ALI LABS X', legalName: 'ALI LABS X (PRIVATE) LIMITED', url: H + '/', logo: H + '/brand/alx-mark.svg', email: 'Jahanzaib@alilabsx.com', telephone: '+923066422442', contactPoint: { '@type': 'ContactPoint', contactType: 'sales', telephone: '+923066422442', email: 'Jahanzaib@alilabsx.com', availableLanguage: ['en', 'ar', 'ur', 'zh'] }, sameAs: ['https://github.com/Ali-Labs-X'], foundingDate: '2026-11-18', founder: { '@type': 'Person', name: 'Jahanzaib Ali Ashraf', jobTitle: 'Founder and CEO', sameAs: ['https://www.linkedin.com/in/jahanzaib-ali-labsx', 'https://github.com/Jahanzaib211'] }, address: { '@type': 'PostalAddress', addressLocality: 'Lahore', addressRegion: 'Punjab', addressCountry: 'PK' } }
const ORGS = { en: 'Home', ar: 'الرئيسية', ur: 'صفحہ اول', zh: '首页' }
const graph = (l, url, title, desc, crumbs, extra) => JSON.stringify({ '@context': 'https://schema.org', '@graph': [ORG, { '@type': 'WebSite', '@id': H + '/#site', url: H + '/', name: 'ALI LABS X', publisher: { '@id': H + '/#org' }, inLanguage: ['en', 'ar', 'ur', 'zh-Hans'] }, { '@type': 'WebPage', '@id': url, url, name: title, description: desc, inLanguage: l === 'zh' ? 'zh-Hans' : l, isPartOf: { '@id': H + '/#site' }, about: { '@id': H + '/#org' } }, ...extra, ...(crumbs.length > 1 ? [{ '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }] : [])] }).replace(/</g, '\\u003c')
// The header menu. Three groups that open on click, plus Insights on its own
function menu(l, r, here) {
  const t = T[l], n = MENU[l], en = l === 'en' ? '' : ' hreflang="en"', cur = k => (here === k ? ' aria-current="page"' : '')
  const group = (id, label, on, body) => `<div class="dd dd-${id}"><button type="button" class="dd-b" aria-expanded="false" aria-controls="dd-${id}"${on ? ' data-here' : ''}>${label}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3"/></svg></button><div class="dd-p" id="dd-${id}">${body}</div></div>`
  const list = items => `<ul class="dd-list">${items.map(([k, label, note]) => `<li><a href="${r}${k}/"${cur(k)}><b>${label}</b><span>${note}</span></a></li>`).join('')}</ul>`
  const ai = `<div class="mega">${AI_LINKS.map(([h, links]) => `<div class="mega-col"><p class="mega-h">${n[h]}</p><ul>${links.map(([k, href]) => `<li><a href="${href}"${en}>${n[k]}</a></li>`).join('')}</ul></div>`).join('')}<div class="mega-cta"><a class="cli-entry" href="${r}ai-infrastructure/cli/"><img width="32" height="32" alt="" src="/brand/alx-cli-mark.svg">ALX CLI ↗</a><b>${n.start}</b><p>${n.startP}</p><a class="mega-go" href="/ai-infrastructure-sourcing/#fit"${en}>${n.startB}</a></div></div>`
  const [demo,cost,contact,all] = SHORTCUTS[l]
  const work = `<div class="work-map"><div>
    ${list([['solutions', t.nav[0], n.sol], ['services', t.nav[1], n.svc]])}
    <a class="work-cost" href="/open-numbers/#calculator"${en}>${cost}</a>
    </div><div class="work-products"><a href="${r}products/#directory"><b>${demo}</b></a>
    <ul>${P.map(k=>`<li><a href="${r}products/#${k}"><img src="/brand/${k}-mark.svg" alt="" width="28" height="28"><span dir="ltr">${N[k]}</span></a></li>`).join('')}</ul>
    <a class="all-products" href="${r}products/">${all}</a></div></div>`
  return group('work', copy[l][0], ['solutions', 'products', 'services'].includes(here), work)
    + `<a href="${r}pricing/"${cur('pricing')}>${copy[l][1]}</a>`
    + group('ai',  n.ai, here === 'infra', ai)
    + `<a href="/insights/"${en}${cur('insights')}>${UI[l].ins}</a>`
    + group('firm', n.firm, ['approach', 'company'].includes(here), list([['approach', t.nav[3], n.appr], ['company', t.nav[4], n.comp]]).replace('</ul>', `<li><a href="${r}contact/"><b>${t.contact}</b><span>${contact}</span></a></li><li><a class="firm-client" href="/client/"${en}><b>${t.client}</b></a></li><li><a href="/team/"${en}${cur('team')}><b lang="en">Team sign-in</b><span lang="en">Staff tools and resources</span></a></li></ul>`))
}
function page(l, path, title, desc, main, { alt = true, extra = [], crumb = [], img = '', home = false, d3 = false, noindex = false, here = '', client = false } = {}) {
  const team = here === 'team'
  const t = T[l], r = root(l), url = H + r + path, other = x => root(x) + (alt ? path : ''), en = l === 'en' ? '' : ' hreflang="en"'
  const html = `<!doctype html>
<html lang="${l === 'zh' ? 'zh-Hans' : l}" dir="${t.dir}" data-theme="${THEME}"${client ? ' data-client' : ' data-public'}>
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${client ? `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' ${team ? 'https://crm.alilabsx.com' : API}; object-src 'none'; base-uri 'self'; form-action 'self'; frame-src 'none'` : `default-src 'self'; script-src 'self' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://*.google-analytics.com https://www.googletagmanager.com; font-src 'self'; connect-src 'self' ${API} https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-src 'none'`}">
<meta name="referrer" content="${team ? 'no-referrer' : client ? 'strict-origin' : 'strict-origin-when-cross-origin'}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? `<meta name="robots" content="noindex${client ? ', nofollow' : ''}">` : `<link rel="canonical" href="${url}">`}
${alt && !noindex ? L.map(x => `<link rel="alternate" hreflang="${x === 'zh' ? 'zh-Hans' : x}" href="${H}${other(x)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${H}${other('en')}">` : ''}
<link rel="alternate" type="application/rss+xml" title="ALI LABS X Insights" href="/feed.xml">
<meta name="theme-color" content="${THEME === 'light' ? '#ffffff' : '#050a16'}">
<link rel="icon" type="image/svg+xml" href="/brand/alx-icon.svg">
<link rel="icon" type="image/png" sizes="48x48" href="/assets/favicon.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="ALI LABS X">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${{ en: 'en_US', ar: 'ar_AR', ur: 'ur_PK', zh: 'zh_CN' }[l]}">
<meta property="og:image" content="${H}/${img && existsSync(`public/og/${img}`) ? `og/${img}` : 'og-image.png'}">
<meta property="og:image:alt" content="ALI LABS X">
<link rel="manifest" href="/site.webmanifest">
<meta name="twitter:card" content="summary_large_image">
${`<script type="application/json" id="lead-text">${JSON.stringify({ ...Object.fromEntries(Object.entries(t.lead).filter(([k, v]) => typeof v === 'string' || ['tips', 'more', 'nextP'].includes(k))), name: t.name }).replace(/</g, '\\u003c')}</script>\n`}${noindex ? '' : `<script type="application/ld+json">${graph(l, url, title, desc, [[ORGS[l], H + r], ...(path.startsWith('products/') && path !== 'products/' ? [[t.nav[2], H + r + 'products/']] : []), ...crumb, ...(path ? [[title, url]] : [])], extra)}</script>\n`}${client ? '' : `<script type="application/json" id="consent-text">${JSON.stringify(CO[l]).replace(/</g, '\\u003c')}</script>`}
${d3 ? `<script type="application/json" id="i18n">${JSON.stringify({ js: t.js, inf: t.inf, ask: t.solAsk }).replace(/</g, '\\u003c')}</script>\n` : ''}${[l === 'zh' ? 'alx-chinese' : 0, t.dir === 'rtl' ? 'alexandria-arabic' : 0, 'alexandria-latin'].filter(Boolean).map(f => `<link rel="preload" href="/assets/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
${d3 && main.includes('class="wrap story-page"') ? '<script src="/story-layout.js"></script>' : ''}<link rel="stylesheet" href="/src/style.css">
<script type="module" src="/src/${client ? 'shell' : 'main'}.ts"></script>${team ? '\n<script type="module" src="/src/team.ts"></script>' : client ? '\n<script type="module" src="/src/client.ts"></script>' : ''}
</head>
<body>
<!--email_off-->
<div class="bg" aria-hidden="true"><i></i><i></i><canvas></canvas></div>
<a class="skip" href="#main">${t.skip}</a>
<header><div class="wrap">
<a class="logo" href="${r}"><img src="/brand/alx-mark.svg" alt="" width="62" height="28"><span dir="ltr">ALI LABS X<small>(PRIVATE) LIMITED</small></span></a>
<button class="menu" aria-expanded="false" aria-controls="nav" data-open="${t.menu}" data-close="${t.close}">${t.menu}</button>
<nav id="nav" aria-label="${t.menu}">${menu(l, r, here)}<a class="client-in" href="/client/"${l === 'en' ? '' : ' hreflang="en"'}${client && !team ? ' aria-current="page"' : ''}>${t.client}</a><details class="lang"><summary aria-label="${t.lang}">${t.name}</summary><div>${L.map(x => `<a href="${other(x)}" lang="${x}" dir="${T[x].dir}"${x === l ? ' aria-current="true"' : ''}>${T[x].name}</a>`).join('')}</div></details><a class="btn" href="${mail('Project enquiry')}" data-lead="">${t.contact}</a></nav>
</div></header>
${main}
<footer><div class="wrap f-brand"><a class="logo" href="${r}" aria-label="ALI LABS X"><img src="/brand/alx-mark.svg" alt="" width="74" height="34"><span dir="ltr">ALI LABS X<small>(PRIVATE) LIMITED</small></span></a><p>${t.desc}</p><a class="btn" href="${mail('Project enquiry')}" data-lead="">${t.start}</a><a class="f-mail" dir="ltr" href="mailto:Jahanzaib@alilabsx.com">Jahanzaib@alilabsx.com</a></div>
<div class="wrap f-top"><nav class="f-sol" aria-label="${t.nav[0]}"><b>${t.nav[0]}</b><div>${t.sol.map((x, i) => `<a href="${r}solutions/${SLUGS[i]}/">${x[1]}</a>`).join('')}</div></nav>
<nav aria-label="${t.nav[2]}"><b>${t.nav[2]}</b><div>${P.map(k => `<a dir="ltr"${home ? ` data-task="${tasks[k][l]}"` : ''} href="${r}products/${k}.html">${N[k]}</a>`).join('')}</div></nav>
<nav class="f-company" aria-label="${t.nav[4]}"><b>${t.nav[4]}</b><div><a href="${r}company/">${t.nav[4]}</a><a href="${r}services/">${t.nav[1]}</a><a href="${r}pricing/">${copy[l][1]}</a><a href="${r}approach/">${t.nav[3]}</a><a href="/insights/"${en}>${UI[l].ins}</a><a href="/ai-infrastructure-intelligence/"${en}>${UI[l].ai}</a><a href="/investors/"${en}>${UI[l].inv}</a>${['enterprise', 'careers', 'contact'].map((k, i) => `<a href="${r}${k}/">${t.foot[i]}</a>`).join('')}</div></nav>
<nav class="f-access" aria-label="ALX"><b>ALX</b><div><a href="${r}ai-infrastructure/cli/">ALX CLI</a><a href="${r}ai-infrastructure/cli/install/">${cli[l][0]}</a><a href="/client/"${en}>${t.client}</a><a href="/team/" lang="en">Team sign-in</a><a href="/open-numbers/" lang="en">Open numbers</a></div></nav>
<nav aria-label="${t.foot[5]}"><b>${t.foot[5]}</b><div><a href="${r}privacy.html">${t.priv}</a><a href="${r}terms.html">${t.terms}</a><a href="${r}cookies/">${t.foot[4]}</a><a href="${r}security/">${t.foot[3]}</a>${client ? '' : `<button type="button" data-consent>${CO[l].open}</button>`}</div></nav></div>
<div class="wrap f-base"><p><span dir="ltr">&copy; 2026 ALI LABS X (PRIVATE) LIMITED</span><span>${t.ft}</span></p><nav aria-label="${t.lang}">${L.map(x => `<a href="${other(x)}" lang="${x}"${x === l ? ' aria-current="true"' : ''}>${T[x].name}</a>`).join('')}</nav><nav aria-label="GitHub, LinkedIn"><a href="https://github.com/Ali-Labs-X">GitHub</a><a href="https://www.linkedin.com/in/jahanzaib-ali-labsx">LinkedIn</a></nav></div></footer>
${noindex ? '' : `<aside aria-label="WhatsApp"><a class="wa" href="${WA(t)}" target="_blank" rel="noopener" aria-label="${t.wa}">${WI}</a></aside>`}
<!--/email_off-->
</body>
</html>
`
  // A page that forgets to say it is public is private, and a private page must never say it is public
  if (client ? !html.includes('data-client') : !html.includes('data-public')) throw new Error(`The page marker of ${l}/${path} is wrong`)
  return html
}
const demo = (k, t) => {
  const j = t.js
  if (k === 'nova-bots') return `<div id="bots-demo" class="demo"><p class="do">${j.send}</p><div class="opts">${j.jobs.map((x, i) => `<button type="button" data-job="${i}" aria-pressed="${i === 0}">${x[0]}</button>`).join('')}</div><div class="squad" aria-hidden="true">${j.roles.map(x => `<span class="bot">${x}</span>`).join('')}</div><ol aria-live="polite">${j.jobs[0][1].map(step => `<li>${step}</li>`).join('')}</ol></div>`
  if (k === 'nova') return `<div id="nova-demo" class="demo"><p class="do">${j.inspect}</p><div role="tablist" aria-label="NOVA" class="tabs">${j.tabs.map((x, i) => `<button type="button" role="tab" id="t-${i}" aria-controls="nova-pane">${x}</button>`).join('')}</div><div role="tabpanel" id="nova-pane" tabindex="0"></div></div>`
  if (k === 'loco') return `<div id="loco-demo" class="demo"><label class="do" for="vram">${j.vram} <output dir="ltr">12 GB</output></label><input id="vram" type="range" min="6" max="24" step="2" value="12"><div class="meter"><div class="fill"></div></div><div class="opts">${j.models.map((x, i) => `<button type="button" data-i="${i}" data-gb="${[4.5, 9, 18, 1][i]}" aria-pressed="false">${x}<small dir="ltr">${[4.5, 9, 18, 1][i]} GB</small></button>`).join('')}</div><p class="say" aria-live="polite">${j.load}</p></div>`
  if (j.px[k]) { const [ask, jobs, stages] = j.px[k]; return `<div id="${k}-demo" class="demo flow" data-flow="${k}" data-model="${FORM[k]}"><p class="do">${ask}</p><div class="opts">${jobs.map((x, i) => `<button type="button" data-job="${i}" aria-pressed="${i === 0}">${x[0]}</button>`).join('')}</div><div class="squad" aria-hidden="true">${stages.map(x => `<span class="bot">${x}</span>`).join('')}</div><ol aria-live="polite">${jobs[0][1].map(step => `<li>${step}</li>`).join('')}</ol></div>` }
  return `<div id="store-demo" class="demo"><p class="do">${j.shop}</p><div class="opts">${j.blocks.map((x, i) => `<button type="button" data-add="${i}">${x}</button>`).join('')}</div><div class="hues">${['#0268f4', '#0b7a5b', '#7a3ef0'].map((c, i) => `<button type="button" data-hue="${c}" aria-pressed="${!i}" aria-label="${j.hues[i]}" style="background:${c}"></button>`).join('')}</div><div class="shop"></div></div>`
}
const WA = t => `https://wa.me/923066422442?text=${encodeURIComponent(t.waHi)}`
const WI = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 4a12 12 0 0 0-10.300 18.200L4 28l6-1.600A12 12 0 1 0 16 4Zm-4.500 6.500c.5 0 .8.100 1 .6l1 2.300c.1.300 0 .6-.2.800l-1 1.200c1 1.900 2.500 3.200 4.500 4l1.100-1.300c.2-.3.500-.4.9-.2l2.300 1.100c.4.200.6.500.5.900-.2 1.700-1.700 2.800-3.300 2.600-4.800-.7-8.400-4.200-9.200-8.700-.2-1.700.9-3.200 2.400-3.300Z" fill="currentColor"/></svg>'
// One drawing per problem, in the order of content sol
const ICON = [
  '<path d="M4 6h14v9H10l-4 4v-4H4zM14 18v3h8l4 4v-4h2v-9h-6"/>', '<path d="M5 7h22v20H5zM5 13h22M11 4v6M21 4v6M12 20l3 3 6-6"/>', '<path d="M16 8c-3-2-7-2-11-1v18c4-1 8-1 11 1 3-2 7-2 11-1V7c-4-1-8-1-11 1zM16 8v18"/>', '<path d="M4 8h9l3 4h12v14H4zM13 19h6M16 16v6"/>', '<circle cx="12" cy="11" r="5"/><path d="M3 27c0-6 4-9 9-9s9 3 9 9M21 7a5 5 0 0 1 0 8M24 19c3 1 5 4 5 8"/>', '<path d="M5 18v-3a11 11 0 0 1 22 0v3M5 17h5v8H5zM22 17h5v8h-5zM24 25c0 3-3 4-7 4"/>', '<path d="M4 5h7v22H4zM13 5h7v14h-7zM22 5h7v9h-7z"/>', '<path d="M4 27h24M7 27V17M14 27V10M21 27v-7M27 27V5"/>', '<path d="M26 12A11 11 0 0 0 6 11M6 20a11 11 0 0 0 20 1M26 5v7h-7M6 27v-7h7"/>', '<path d="M3 9h17v14H3zM20 14l9-5v14l-9-5"/>', '<circle cx="11" cy="16" r="6"/><path d="M17 16h12v5M24 16v4"/>', '<path d="M16 3l11 4v8c0 7-5 12-11 14C10 27 5 22 5 15V7zM16 10l1.500 4.500L22 16l-4.500 1.500L16 22l-1.500-4.500L10 16l4.500-1.500z"/>', '<path d="M4 12l3-8h18l3 8M4 12c0 4 6 4 6 0 0 4 6 4 6 0 0 4 6 4 6 0 0 4 6 4 6 0M6 16v12h20V16M13 28v-8h6v8"/>', '<path d="M3 17h6l3-9 6 17 4-12 2 4h5"/>']
for (const l of L) {
  const c = copy[l], t = T[l], r = root(l), dir = '.' + r; mkdirSync(dir + 'products', { recursive: true })
  const scene = (id, form, side, inner, cls = '') => `<section ${id ? `id="${id}" ` : ''}class="scene ${side < 0 ? 'right ' : ''}${cls}" data-form="${form}" data-side="${side}"><div class="wrap">${inner}</div></section>\n`
  const fo = t.founder, ORDER = P
  const open = '<canvas id="world" aria-hidden="true"></canvas>\n<main id="main">\n'
  const close = scene('contact', 'logo', 0, `<h2>${t.enH}</h2><p class="lead">${t.enP}</p><div class="row mid"><a class="btn" href="${mail('Project enquiry')}" data-lead="">${t.lead.open}</a><a class="link" dir="ltr" href="mailto:Jahanzaib@alilabsx.com">Jahanzaib@alilabsx.com</a></div><a class="wa-line" href="${WA(t)}" target="_blank" rel="noopener">${WI}<span>${t.wa}</span><b dir="ltr">+92 306 6422442</b></a>`, 'end') + '</main>'
  const at5 = ['solutions', 'services', 'products', 'approach', 'company']
  const put = (k, title, desc, m, extra = []) => { mkdirSync(`${dir}${k}`, { recursive: true }); writeFileSync(`${dir}${k}/index.html`, page(l, `${k}/`, ['products','pricing'].includes(k) ? title + ' · ALI LABS X' : t.seo.ti[at5.indexOf(k) + 1], desc, open + m + close, { d3: true, here: k, img: `${l}-${k}.jpg`, extra })) }
  const two = `<section class="light solid"><div class="wrap two">${t.two.map(x => `<div><h2>${x[0]}</h2><p>${x[1]}</p></div>`).join('')}</div></section>\n`
  const hero = (form, h, d, go, label, extraLink = '', lead = '', action = t.start) => `<section class="hero" data-form="${form}" data-side="1"><div class="wrap"><div class="h-text"><img class="flat" src="/brand/alx-mark.svg" alt="" width="1452" height="665"><h1>${h}</h1><p>${d}</p><div class="row"><a class="btn" href="${mail(lead || 'Project enquiry')}" data-lead="${lead}">${action}</a><a class="link" href="${go}">${label}</a>${extraLink}</div></div></div></section>\n`
  // Home
  let m = `<section class="hero" data-demo-label="${demoAction[l]}" data-story-label="${t.tale}" data-form="logo" data-side="1"><div class="wrap"><img class="flat" src="/brand/alx-mark.svg" alt="" width="1452" height="665"><h1>${t.h1}</h1><p>${t.hero}</p><div class="row"><a class="btn" href="${mail('Project enquiry')}" data-lead="">${t.start}</a><a class="link" href="${r}solutions/">${t.disc}</a></div></div></section>\n`
  const [question, ...intents] = paths[l]
  m += `<section class="client-paths" aria-labelledby="choose-path"><div class="wrap"><h2 id="choose-path">${question}</h2><ul>${[r+'products/#solutions', r+'products/#directory', '/open-numbers/#on-calc'].map((url,i) => `<li><a href="${url}"${i===2 && l!=='en' ? ' hreflang="en"' : ''}><span>${intents[i]}${i===2 && l!=='en' ? ' <small lang="en">English</small>' : ''}</span>${ic(IC.arrow[0], 'go')}</a></li>`).join('')}</ul></div></section>\n`
  t.story.forEach((s, i) => { m += scene('', ['build', 'own', 'innovate'][i], i === 1 ? -1 : 1, `<div class="say-big"><h2>${s[0]}</h2><p>${s[1]}</p></div>`) })
  m += `<section class="dark solid ways"><div class="wrap"><ul>${[['solutions', t.solP], ['pricing', c[3]], ['products', t.prP], ['approach', t.apH], ['company', fo.ch]].map(([k, d], i) => `<li><a href="${r}${k}/">${ic(IC.nav[i])}<b>${k === 'pricing' ? c[1] : k === 'products' ? c[0] : t.nav[i]}</b><span>${d}</span>${ic(IC.arrow[0], 'go')}</a></li>`).join('')}</ul></div></section>\n`
  writeFileSync(dir + 'index.html', page(l, '', t.seo.ti[0], t.desc, open + m + close, { home: true, d3: true, img: `${l}-home.jpg` }))
  // Solutions
  const destinations = SLUGS.map((slug,i) => {
    const work = solutionWork[slug]
    if (typeof work === 'string') return {
      href: `${r}products/#${work}`, name: N[work],
      mark: `<img width="36" height="36" src="/brand/${work}-mark.svg" alt="">`, problem: t.sol[i][0]
    }
    return {href: `${r}services/#service-${work}`, name: t.svc[work][0]}
  })
  const matches = destinations.filter(d => d.mark).map(d => `
    <li><a href="${d.href}">${d.mark}<span>${d.problem}</span><b dir="ltr">${d.name}</b>${ic(IC.arrow[0], 'go')}</a></li>`).join('')
  const solutionIntro = `<section class="hero solution-intro" data-form="marks" data-side="1">
    <div class="wrap"><div class="h-text"><h1>${problemHeading[l]}</h1>
    <ul class="problem-matches">${matches}</ul>
    <div class="row"><a class="btn" href="#solutions">${t.nav[0]}</a>
    <a class="link" href="${r}products/#directory">${SHORTCUTS[l][3]}</a></div>
    </div></div></section>`
  const problems = scene('solutions', 'desk', 1.3, `<div class="panel wide"><h2>${t.solP}</h2><select class="solution-select" aria-label="${t.nav[0]}">${t.sol.map(([name],i) => `<option value="${i}">${name}</option>`).join('')}</select><fieldset class="sols"><legend class="vh">${t.nav[0]}</legend>${t.sol.map((s, i) => `<label class="sol"${i ? '' : ' data-pin'}><input type="radio" name="sol" value="${i}" data-match="${destinations[i].href}" data-name="${esc(destinations[i].name)}" data-m="${mail(T.en.sol[i][1])}" data-u="${r}solutions/${SLUGS[i]}/"${i ? '' : ' checked'}><span><svg viewBox="0 0 32 32" aria-hidden="true">${ICON[i]}</svg><em>${s[0]}</em><b>${s[1]}</b></span></label>`).join('')}</fieldset><div class="sol-go"><a id="sol-match" href="${destinations[0].href}"><b dir="auto">${destinations[0].name}</b>${ic(IC.arrow[0], 'go')}</a><a id="sol-read" class="link" href="${r}solutions/${SLUGS[0]}/">${UI[l].read}</a><a id="sol-ask" class="btn" data-lead="sol" href="${mail(T.en.sol[0][1])}">${t.solAsk}</a></div></div>`)
  put('solutions', t.nav[0], t.seo.de[0], solutionIntro + problems + two)
  for (const setup of [false,true]) {
    const path = 'ai-infrastructure/cli/' + (setup ? 'install/' : '')
    mkdirSync(dir+path,{recursive:true})
    writeFileSync(dir+path+'index.html', page(l,path,(setup ? cli[l][0] : 'ALX CLI')+' · ALI LABS X',setup ? cli[l][2] : t.p['alx-cli'],cliPage(l,r,digest,setup),{here:'infra',img:l+'-alx-cli.jpg'}))
  }
  put('services', t.nav[1], t.seo.de[1], hero('innovate', t.seo.sv, t.coP, '#services', t.more) + `<section id="services" class="dark solid"><div class="wrap"><h2 class="vh">${t.nav[1]}</h2><div class="services">${t.svc.map((x, i) => `<div id="service-${i}">${ic(IC.svc[i])}<h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}</div></div></section>\n` + two, t.svc.map(x => ({ '@type': 'Service', name: x[0], description: x[1], provider: { '@id': H + '/#org' } })))
  const related = k => `<div class="work-context">${k === 'alx-cli' ? `<a href="${r}ai-infrastructure/cli/">ALX CLI ↗</a><a href="${r}ai-infrastructure/cli/install/">${cli[l][0]}</a>` : ''}${examples.map((keys,i)=>keys.includes(k) ? `<a href="${r}services/#service-${i}">${t.svc[i][0]}</a>` : '').join('')}<a href="${r}pricing/?product=${k}#plan">${c[1]}</a></div>`
  const [intro, terms, request, seeRates] = discovery[l]
  const sheet = rateSheet(l, t)
  const pricingDescription = [intro, discovery[l][4], rateSummary(sheet)].join(' · ')
  put('pricing', c[1], pricingDescription, hero('investment', intro, terms, '#rates', seeRates, '', 'Free discovery call', request) + rates(l,sheet) + pricing(c, Object.fromEntries(P.map(k=>[k,N[k]])), mail('Pricing')), rateSchema(sheet, H, H+r+'pricing/'))
  // Products
  const [search, clear, empty] = finder[l]
  const directory = `<nav id="directory" class="product-index" aria-label="${t.nav[2]}">
    <div class="wrap">
      <div class="finder-head">
        <h2>${SHORTCUTS[l][0]}</h2>
        <div class="finder-search" hidden>
          ${ic('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>')}
          <input type="search" aria-label="${search}" placeholder="${search}" aria-controls="product-list" autocomplete="off">
          <button type="button" aria-label="${clear}" hidden>×</button>
        </div>
      </div>
      <p class="finder-status" role="status" data-empty="${empty}"></p>
      <ul id="product-list">${P.map(k => `<li><a href="#${k}"><img src="/brand/${k}-mark.svg" width="36" height="36" alt=""><b dir="ltr">${N[k]}</b><span>${tasks[k][l]}</span>${ic(IC.arrow[0], 'go')}</a></li>`).join('')}</ul>
    </div>
  </nav>`
  put('products', c[0], t.prP, hero('marks', c[0], t.prP, '#directory', c[28], `<a class="link" href="#solutions">${t.nav[0]}</a>`) + directory + problems + P.map((k, i) => scene(k, FORM[k], i % 2 ? 1 : -1, `<div class="panel"><a class="demo-return" href="#directory">${ic(IC.arrow[0])}${SHORTCUTS[l][0]}</a><h2 class="p-name"><img src="/brand/${k}-mark.svg" alt="" width="54" height="54"><span dir="ltr">${N[k]}</span></h2><p>${t.p[k]}</p>${demo(k, t)}${related(k)}<div class="row"><a class="btn" href="${mail(N[k] + ' private demo request')}" data-demo-name="${N[k]}" data-lead="${N[k]} private demo">${t.demo}</a><a class="link" href="${r}products/${k}.html">${t.tale}</a>${VISIT[k] ? `<a class="link" href="${VISIT[k]}" target="_blank" rel="noopener">${t.visit}</a>` : ''}</div></div>`)).join('') + two, t.svc.map(x => ({ '@type':'Service', name:x[0], description:x[1], provider:{'@id':H+'/#org'} })))
  // Approach
  put('approach', t.nav[3], `${t.story[0][1]} ${t.infP}`, hero('build', t.apH, t.story[0][1], '#approach', t.more) + `<section id="approach" class="dark solid"><div class="wrap"><ol class="steps">${t.ap.map((x, i) => `<li>${ic(IC.ap[i])}<b>${x[0]}</b>${x[1]}</li>`).join('')}</ol></div></section>\n` + scene('infrastructure', 'onprem', -1, `<div class="panel"><h2>${t.infH}</h2><p>${t.infP}</p><fieldset class="seg"><legend class="vh">${t.infP}</legend>${['cloud', 'onprem', 'airgap'].map(k => `<label><input type="radio" name="deploy" value="${k}"${k === 'onprem' ? ' checked' : ''}><span>${t.inf[k][0]}</span></label>`).join('')}</fieldset><p id="deploy-out" class="out" aria-live="polite">${t.inf.onprem[1]}</p></div>`))
  // Company
  put('company', t.nav[4], `${t.coP} ${t.ft}`, hero('own', t.coH, t.coP, '#founder', t.more) + scene('founder', 'marks', 1, `<div class="f-col"><h2>${fo.h}</h2><p class="f-lead">${fo.i}</p><ul class="f-q">${fo.q.map(x => `<li>${x}</li>`).join('')}</ul><p>${fo.t}</p><h3>${fo.fh}</h3><ul class="f-p">${ORDER.map((k, i) => `<li data-mark="${i}"><a href="${r}products/${k}.html"><img src="/brand/${k}-mark.svg" alt="" width="40" height="40"><span><b dir="ltr">${N[k]}</b> ${fo.f[i]}</span></a></li>`).join('')}</ul><h3 data-mark="${ORDER.length}">${fo.ch}</h3>${fo.c.map(x => `<p>${x}</p>`).join('')}<p><a class="link" href="https://github.com/Ali-Labs-X">${fo.rev}</a></p><p class="f-end">${fo.e} <b>${fo.tell}</b></p><div class="row"><a class="btn" href="${mail('Discovery')}" data-lead="Founder story">${t.lead.open}</a></div><div class="f-sign"><b>${fo.name}</b><span>${fo.role}</span></div></div>`, 'founder') + `<section id="team" class="dark solid"><div class="wrap"><h2>${fo.th}</h2><p class="lead">${fo.tp}</p><ul class="team">${fo.team.map(x => `<li><b>${x[0]}</b><span>${x[1]}</span><p>${x[2]}</p></li>`).join('')}</ul></div></section>\n<section id="company" class="light solid"><div class="wrap company"><div><h2 dir="ltr">ALI LABS X</h2><p class="lead">${t.desc.replace(/^ALI LABS X\s*/, 'ALI LABS X ')}</p></div><dl><div><dt>${t.dl[0]}</dt><dd dir="ltr">ALI LABS X (PRIVATE) LIMITED</dd></div><div><dt>${t.dl[1]}</dt><dd>${t.dv[0]}</dd></div><div><dt>${t.dl[2]}</dt><dd><a href="https://leap.secp.gov.pk/#/verify-company-info/0366968">0366968</a></dd></div><div><dt>${t.dl[3]}</dt><dd>${t.dv[1]}</dd></div><div><dt>${t.dl[4]}</dt><dd>${t.dv[2]}</dd></div><div><dt>${t.em}</dt><dd><a dir="ltr" href="mailto:Jahanzaib@alilabsx.com">Jahanzaib@alilabsx.com</a></dd></div><div><dt>WhatsApp</dt><dd><a dir="ltr" href="${WA(t)}" target="_blank" rel="noopener">+92 306 6422442</a></dd></div></dl></div></section>\n`)
  P.forEach((k, i) => {
    const s = t.st[k], nx = P[(i + 1) % P.length], title = t.pt.replace('{n}', N[k])
    writeFileSync(`${dir}products/${k}.html`, page(l, `products/${k}.html`, title, `${s[0]} ${t.p[k]}`, `<canvas id="world" aria-hidden="true"></canvas>
<main id="main"><article class="wrap story-page" data-product="${FORM[k]}"><div class="story-col">
<section class="story-top" data-form="${FORM[k]}" data-side="1"><img src="/brand/${k}-mark.svg" alt="" width="256" height="256"><h1 dir="ltr">${N[k]}</h1><p>${s[0]}</p>${k === 'alx-cli' ? `<a class="btn" href="${r}ai-infrastructure/cli/install/">${cli[l][0]}</a>` : ''}<a class="link try-product" href="${r}products/#${k}">${demoAction[l]} · <b dir="ltr">${N[k]}</b></a></section>
${[0, 1, 2].map(n => `<section class="chapter" data-ch="${n}"><h2>${t.ch[n]}</h2><p>${s[n + 1]}</p></section>`).join('\n')}
<section class="chapter" data-ch="3"><h2>${t.ch[3]}</h2><ul>${s[4].map(x => `<li>${x}</li>`).join('')}</ul>${CODE[k] ? `<p><a class="link" href="${CODE[k]}">${t.src}</a></p>` : ''}</section>
${related(k)}<div class="next"><a class="btn" href="${mail(N[k] + ' private demo request')}" data-demo-name="${N[k]}" data-lead="${N[k]} private demo">${t.demo}</a>${VISIT[k] ? `<a class="link" href="${VISIT[k]}" target="_blank" rel="noopener">${t.visit}</a>` : ''}<a class="link" href="${r}products/${nx}.html">${t.next.replace('{n}', N[nx])}</a></div></div></article></main>`, { d3: true, here: 'products', img: `${l}-${k}.jpg`, extra: CODE[k] ? [{ '@type': 'SoftwareSourceCode', name: N[k], description: t.p[k], codeRepository: CODE[k], author: { '@id': H + '/#org' } }] : [] }))
  })
  // One page for each problem
  SLUGS.forEach((k, i) => {
    const s = SOL[l][i], u = UI[l], path = `solutions/${k}/`, rel = [1, 5, 9].map(n => (i + n) % 14)
    const work = solutionWork[k], product = typeof work === 'string', model = product ? FORM[work] : 'desk'
    const proof = product
      ? `<img src="/brand/${work}-mark.svg" width="42" height="42" alt=""><span><b dir="ltr">${N[work]}</b>${tasks[work][l]}</span>`
      : `${ic(IC.svc[work])}<span><b>${c[0]}</b>${t.svc[work][0]}</span>`
    mkdirSync(dir + path, { recursive: true })
    writeFileSync(`${dir}${path}index.html`, page(l, path, `${s[0]}${l === 'zh' ? '，' : l === 'en' ? ', ' : '، '}ALI LABS X`, `${s[0]}${t.dir === 'rtl' && l === 'ur' ? '۔' : l === 'zh' ? '。' : '.'} ${s[3]}`, `<canvas id="world" aria-hidden="true"></canvas>
<main id="main"><article class="wrap story-page" data-product="${model}" data-screen="${i}"><div class="story-col">
<section class="story-top sol-top" data-form="${model}" data-side="1"><p class="back"><a href="${r}solutions/">${t.nav[0]}</a></p><h1>${s[0]}</h1><p>${t.sol[i][0]}${l === 'zh' || l === 'ur' ? '。'.replace('。', l === 'ur' ? '۔' : '。') : '.'}</p><div class="row"><a class="btn" href="${mail(T.en.sol[i][1])}" data-lead="sol" data-sol="${i}">${t.solAsk}</a><a class="link" href="${destinations[i].href}" dir="auto">${destinations[i].name}</a></div></section>
<section class="chapter" data-ch="0"><h2>${u.h[0]}</h2><p>${s[1]}</p></section>
<section class="chapter" data-ch="1"><h2>${u.h[1]}</h2><ul>${s[2].map(x => `<li>${x}</li>`).join('')}</ul></section>
<section class="chapter" data-ch="2"><h2>${u.h[2]}</h2><p>${s[3]}</p>
<a class="solution-work" href="${r}${product ? 'products/'+work+'.html' : 'services/#service-'+work}">${proof}${ic(IC.arrow[0], 'go')}</a></section>
<section class="chapter" data-ch="3"><h2>${u.h[3]}</h2>${['cloud', 'onprem', 'airgap'].map(x => `<h3>${t.inf[x][0]}</h3><p>${t.inf[x][1]}</p>`).join('')}</section>
<section class="chapter" data-ch="4"><h2>${u.rel}</h2><ul class="rel">${rel.map(n => `<li><a href="${r}solutions/${SLUGS[n]}/">${t.sol[n][0]}</a></li>`).join('')}</ul></section>
<div class="next"><a class="btn" href="${mail(T.en.sol[i][1])}" data-lead="sol" data-sol="${i}">${t.solAsk}</a><a class="link" href="${WA(t)}" target="_blank" rel="noopener">${t.wa}</a></div></div></article></main>`, { d3: true, here: 'solutions', img: `${l}-${k}.jpg`, crumb: [[t.nav[0], H + r + 'solutions/']], extra: [{ '@type': 'Service', name: s[0], description: s[3], serviceType: t.sol[i][1], provider: { '@id': H + '/#org' } }] }))
  })
}
// Company pages, English only
const INFO = { enterprise: ['Enterprise software partner, agreements and security, ALI LABS X', 'How ALI LABS X works with enterprise teams, including agreements, security review, deployment choices and supplier details.'], careers: ['Careers at ALI LABS X', 'Open roles at ALI LABS X and how to introduce yourself to the engineering team.'], contact: ['Contact ALI LABS X', 'Reach ALI LABS X by discovery form, WhatsApp or email to discuss software, private AI and infrastructure.'], security: ['Security at ALI LABS X', 'How this website and your enquiry are protected, and how to report a security concern to ALI LABS X.'], cookies: ['Cookies, ALI LABS X', 'The cookies this website uses, what analytics counts if you accept, and how to change your choice.'], investors: ['Investor overview, ALI LABS X', 'The ALI LABS X story for investors and programs. Sovereign software, private AI and infrastructure that organizations own, from a company registered in Pakistan.'] }
for (const k in INFO) { mkdirSync(k, { recursive: true }); writeFileSync(`${k}/index.html`, page('en', `${k}/`, ...INFO[k], `<main id="main">${readFileSync(`content/${k}.part.html`, 'utf8')}</main>`, { alt: k !== 'investors' })) }
// Client space, by invitation. Its words live in src/client.ts
mkdirSync('team', { recursive: true })
writeFileSync('team/index.html', page('en', 'team/', 'Team sign-in, ALI LABS X', 'Sign in to your ALI LABS X team workspace.', readFileSync('content/team.part.html', 'utf8'), { alt: false, noindex: true, client: true, here: 'team' }))
mkdirSync('client', { recursive: true }); writeFileSync('client/index.html', page('en', 'client/', 'Client space, ALI LABS X', 'The private space for ALI LABS X clients.', `<main id="main"><div class="wrap client" id="client"><h1>Client space</h1><noscript><p>This space needs JavaScript.</p><p id="/cli">Enable JavaScript and sign in to request your ALX CLI code.</p></noscript></div></main>`, { alt: false, noindex: true, client: true }))
for (const l of ['ar', 'ur', 'zh']) for (const [k, [title, desc, html]] of Object.entries(PI[l])) {
  const path = k === 'privacy' || k === 'terms' ? `${k}.html` : `${k}/`; if (path.endsWith('/')) mkdirSync(`${l}/${path}`, { recursive: true })
  writeFileSync(`${l}/${path.endsWith('/') ? path + 'index.html' : path}`, page(l, path, title, desc, `<main id="main">${html}</main>`))
}
// Articles, English only
const body = (b, contents) => b.map(([k, v], i) => k === 'l' ? `<ul>${v.map(x => `<li>${x}</li>`).join('')}</ul>` : k === 'h' ? `<h2 id="part-${i}">${v}</h2>` : `<p>${v}</p>${i === 0 ? contents : ""}`).join('\n'), E0 = T.en
const long = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const WORK = { loco: ['LOCO', '/products/loco.html'], nova: ['NOVA', '/products/nova.html'], 'nova-bots': ['NOVA BOTS', '/products/nova-bots.html'] }
const ask = `<section class="ask"><h2>Working on this now?</h2><p>Tell us what is happening. We read every brief ourselves and reply with questions or a first view.</p><div class="row"><a class="btn" href="${mail('Project enquiry')}" data-lead="Insight">${E0.lead.open}</a><a class="link" href="${WA(E0)}" target="_blank" rel="noopener">${E0.wa}</a></div></section>`
mkdirSync('insights', { recursive: true })
const guides = new Map(INS.map(a => [a.slug, a]))
const planned = subjects.flatMap(([, , keys]) => keys)
if (new Set(planned).size !== INS.length || planned.length !== INS.length || planned.some(k => !guides.has(k))) throw Error('Assign each guide to exactly one subject')
const minutes = a => Math.max(1, Math.ceil(a.body.flatMap(([,v]) => v).join(' ').trim().split(/\s+/).length / 210))
const index = subjects.map(([key, title, slugs]) => `<section class="subject" id="${key}"><h2>${title}</h2><ul>${slugs.map(slug => {
  const a = guides.get(slug)
  return `<li><a href="/insights/${slug}/"><div><h3>${a.title}</h3><p>${a.desc}</p></div><small>${minutes(a)} ${reading.readingTime}</small>${ic(IC.arrow[0], 'go')}</a></li>`
}).join('')}</ul></section>`).join('')
writeFileSync('insights/index.html', page('en', 'insights/', 'Insights on owning software and private AI, ALI LABS X', 'Practical guides on software cost, build or buy, private AI, security, hosting and ownership, written by the engineers at ALI LABS X.', `<main id="main"><div class="wrap insights"><div class="guide-intro"><div><h1>Insights</h1><p class="lead">Practical answers to the questions people ask before they commit to a system.</p><a class="link" href="/open-numbers/">Compare software costs and read our whitepaper</a></div>
<a class="worked" href="/open-numbers/?example=renewal#calculator"><small>${reading.example}</small><strong>${reading.exampleText}</strong><div>${reading.calculation}</div><span>${reading.exampleLink} ${ic(IC.arrow[0], 'go')}</span></a></div>
<nav class="topics" aria-label="${reading.topics}">${subjects.map(([key,title]) => `<a href="#${key}">${title}</a>`).join('')}</nav>${index}</div></main>`, { alt: false, here: 'insights' }))
INS.forEach(a => {
  const siblings = subjects.find(([, , keys]) => keys.includes(a.slug))[2]
  const contents = `<nav class="guide-map" aria-label="${reading.contents}"><strong>${reading.contents}</strong>${a.body.map(([k,v],i) => k === 'h' ? `<a href="#part-${i}">${v}</a>` : '').join('')}</nav>`
  const path = `insights/${a.slug}/`, more = siblings.filter(k => k !== a.slug).map(k => guides.get(k)), w = WORK[a.work]
  mkdirSync(path, { recursive: true })
  writeFileSync(path + 'index.html', page('en', path, a.title, a.desc, `<main id="main"><div class="wrap reader"><article class="post"><p class="back"><a href="/insights/">Insights</a></p><h1>${a.title}</h1><p class="by">ALI LABS X engineering, <time datetime="${a.date}">${long(a.date)}</time> · ${minutes(a)} ${reading.readingTime}</p>
${body(a.body, contents)}
${w ? `<p class="from">This comes from our own work on <a href="${w[1]}">${w[0]}</a>.</p>` : ''}
${ask}
<nav class="also" aria-label="Related"><h2>Related problems</h2><ul>${a.sol.map(n => `<li><a href="/solutions/${SLUGS[n]}/">${E0.sol[n][0]}</a></li>`).join('')}</ul><h2>Read next</h2><ul>${more.map(x => `<li><a href="/insights/${x.slug}/">${x.title}</a></li>`).join('')}</ul></nav></article></div></main>`, { alt: false, here: 'insights', img: `en-${a.slug}.jpg`, crumb: [['Insights', H + '/insights/']], extra: [{ '@type': 'BlogPosting', headline: a.title, description: a.desc, datePublished: a.date, dateModified: a.date, inLanguage: 'en', image: `${H}/og/en-${a.slug}.jpg`, author: { '@id': H + '/#org' }, publisher: { '@id': H + '/#org' }, mainEntityOfPage: H + '/' + path }] }))
})
// AI infrastructure, English only. Facts come from content/infra-facts.json
const INFRA = infraPages({ page, mail })
for (const [path, html] of INFRA) { mkdirSync(path, { recursive: true }); writeFileSync(path + 'index.html', html) }
// Open numbers, English only. Text and figures come from content/open-numbers.mjs, generated from the ALX Atlas
INFRA.push(['open-numbers/', page('en', 'open-numbers/', ON.TITLE, ON.DESC, `<main id="main" class="ix"><script type="application/json" id="on-data">${JSON.stringify(ON.DATA).replace(/</g, '\\u003c')}</script>${ON.HTML}</main>`, { alt: false, img: 'en-open-numbers.jpg' })])
mkdirSync('open-numbers', { recursive: true }); writeFileSync('open-numbers/index.html', INFRA.at(-1)[1])
writeFileSync('public/feed.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>ALI LABS X Insights</title><link>${H}/insights/</link><description>Guides on owning software and private AI</description><language>en</language>${INS.map(a => `<item><title>${esc(a.title)}</title><link>${H}/insights/${a.slug}/</link><guid>${H}/insights/${a.slug}/</guid><pubDate>${new Date(a.date).toUTCString()}</pubDate><description>${esc(a.desc)}</description></item>`).join('')}</channel></rss>\n`)
for (const [f, title] of [['privacy', 'Privacy policy'], ['terms', 'Terms of use'], ['404', 'Page not found']])
  writeFileSync(f + '.html', page('en', f + '.html', `${title}, ALI LABS X`, `${title} of ALI LABS X.`, `<main id="main">${readFileSync(`content/${f}.part.html`, 'utf8')}</main>`, { alt: f !== '404', noindex: f === '404' }))
const KEYS = ['', 'solutions/', 'services/', 'pricing/', 'ai-infrastructure/cli/', 'ai-infrastructure/cli/install/', 'products/', 'approach/', 'company/', ...P.map(k => `products/${k}.html`), ...SLUGS.map(k => `solutions/${k}/`), ...Object.keys(INFO).map(k => `${k}/`), 'privacy.html', 'terms.html'], DAY = new Date().toISOString().slice(0, 10)
const last = f => { try { return execSync(`git log -1 --format=%cs -- "${f}"`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() || DAY } catch { return DAY } }, fileOf = u => (u.replace(/^\//, '') + (u.endsWith('/') ? 'index.html' : ''))
const alts = p => L.map(x => `<xhtml:link rel="alternate" hreflang="${x === 'zh' ? 'zh-Hans' : x}" href="${H}${root(x)}${p}"/>`).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${H}/${p}"/>`
writeFileSync('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${L.flatMap(l => KEYS.filter(p => l === 'en' || p !== 'investors/').map(p => `  <url><loc>${H}${root(l)}${p}</loc><lastmod>${last(fileOf(root(l) + p))}</lastmod>${p === 'investors/' ? '' : alts(p)}</url>`)).concat(['insights/', ...INS.map(a => `insights/${a.slug}/`), ...INFRA.map(([p]) => p)].map(p => `  <url><loc>${H}/${p}</loc><lastmod>${last(fileOf('/' + p))}</lastmod></url>`)).join('\n')}\n</urlset>\n`)
// For AI assistants and other automated readers
const E = T.en, NAV = ['solutions', 'pricing', 'products', 'approach', 'company']
const agents = `# ALI LABS X

> ${E.desc}

ALI LABS X (PRIVATE) LIMITED is registered with the Securities and Exchange Commission of Pakistan, number 0366968, incorporated 18 November 2026, located in Lahore, Pakistan.

## Pages

The first discovery call is free. ${discovery.en[1]}

- [Services](${H}/services/)

${NAV.map((k, i) => `- [${i === 1 ? copy.en[1] : i === 2 ? copy.en[0] : E.nav[i]}](${H}/${k}/): ${[E.solP, copy.en[3], E.prP, E.apH, E.founder.ch][i]}`).join('\n')}

## AI infrastructure

- [ALX CLI](https://alilabsx.com/ai-infrastructure/cli/) and [Linux installation](https://alilabsx.com/ai-infrastructure/cli/install/)

- [AI infrastructure, explained](${H}/ai-infrastructure-intelligence/): plain answers on chips, memory, open models and running costs, every figure with its source and date
- [AI infrastructure, delivered working](${H}/ai-infrastructure-sourcing/): tell us the problem, we design, source, install and hand over private AI infrastructure

## Open numbers

- [Open numbers](${H}/open-numbers/): estimate software rental costs and break-even for 10 to 250 people. Includes the [public ownership whitepaper](${H}/open-numbers/ownership-guide.pdf)

## Products

Demonstrations are private and by request.

${P.map(k => `- [${N[k]}](${H}/products/${k}.html): ${E.p[k]}`).join('\n')}

## Services

${E.svc.map(x => `- ${x[0]}: ${x[1]}`).join('\n')}

## Problems we solve

${E.sol.map((x, i) => `- [${x[1]}](${H}/solutions/${SLUGS[i]}/): ${x[0]}`).join('\n')}

## Insights

${INS.map(a => `- [${a.title}](${H}/insights/${a.slug}/): ${a.desc}`).join('\n')}

## Contact

- Email: Jahanzaib@alilabsx.com
- WhatsApp: +92 306 6422442
- Discovery form: the "${E.lead.open}" button on any page

Hourly rates in USD after scope and estimate approval
${rateSheet('en', E).map(({name,price}) => `- ${name} at USD ${price} per hour`).join('\n')}

Please do not submit the form on behalf of a person without their request.

## Languages

${L.map(l => `- [${T[l].name}](${H}${root(l)})`).join('\n')}

## Policies

- [Privacy](${H}/privacy.html)
- [Terms](${H}/terms.html)
`
for (const f of ['llms.txt', 'agents.txt']) writeFileSync('public/' + f, agents)
