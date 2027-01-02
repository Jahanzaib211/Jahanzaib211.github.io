// The chrome every page shares. The private client space loads only this, so it carries no tracker and no discovery form.
const root = document.documentElement; root.classList.add('js')
// A preview of another look, from ALX Ops. Only the known names are accepted, and the choice follows links on this site
const THEMES = ['classic', 'datahall', 'blueprint', 'light', 'astra'], asked = new URLSearchParams(location.search).get('theme')
export const theme = asked && THEMES.includes(asked) ? asked : (root.dataset.theme ?? 'classic')
if (asked && THEMES.includes(asked)) { root.dataset.theme = asked; document.addEventListener('click', e => { const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="/"]'); if (a && !a.href.includes('theme=')) { const u = new URL(a.href); u.searchParams.set('theme', asked); a.href = u.pathname + u.search + u.hash } }, true) }
// Another site must not show this page inside its own and steal clicks. GitHub Pages cannot send the header that stops it
let framed = false; try { framed = window.top !== window.self && window.top!.location.origin !== location.origin } catch { framed = true }
if (framed) { root.classList.add('framed'); document.body.inert = true; addEventListener('click', e => { e.preventDefault(); e.stopImmediatePropagation() }, true) }
const menu = document.querySelector<HTMLButtonElement>('.menu')!, nav = document.getElementById('nav')!
const set = (o: boolean) => { nav.classList.toggle('open', o); menu.setAttribute('aria-expanded', String(o)); menu.textContent = o ? menu.dataset.close! : menu.dataset.open! }
menu.addEventListener('click', () => set(!nav.classList.contains('open')))
nav.addEventListener('click', e => { if ((e.target as HTMLElement).closest('a')) set(false) })
// The menu groups. One open at a time; a click elsewhere, Escape or leaving the page closes them
const groups = [...document.querySelectorAll<HTMLElement>('.dd')]
const shut = (keep?: HTMLElement) => groups.forEach(d => { if (d !== keep && d.classList.contains('open')) { d.classList.remove('open'); d.querySelector('.dd-b')!.setAttribute('aria-expanded', 'false') } })
for (const d of groups) d.querySelector('.dd-b')!.addEventListener('click', e => { const b = e.currentTarget as HTMLElement, o = !d.classList.contains('open'); shut(d); d.classList.toggle('open', o); b.setAttribute('aria-expanded', String(o)) })
document.addEventListener('click', e => { if (!(e.target as HTMLElement).closest('.dd')) shut() })
nav.addEventListener('click', e => { if ((e.target as HTMLElement).closest('.dd-p a')) shut() })
addEventListener('keydown', e => { const o = groups.find(d => d.classList.contains('open')); if (e.key === 'Escape' && o) { e.preventDefault(); shut(); o.querySelector<HTMLElement>('.dd-b')!.focus() } })
addEventListener('pagehide', () => shut())
const lang = document.querySelector<HTMLDetailsElement>('.lang')
document.addEventListener('click', e => { if (lang?.open && !lang.contains(e.target as Node)) lang.open = false })
addEventListener('keydown', e => { if (e.key === 'Escape' && lang?.open) { e.preventDefault();lang.open = false; lang.querySelector('summary')!.focus() } })
addEventListener('keydown', e => { if (!e.defaultPrevented && e.key === 'Escape' && nav.classList.contains('open')) { set(false); menu.focus() } })
// Leave native Tab order intact. Arrow keys are an optional shortcut inside a group.
for (const group of groups) {
  const trigger = group.querySelector<HTMLButtonElement>('.dd-b')!
  group.addEventListener('keydown', event => {
    if (!['ArrowDown','ArrowUp'].includes(event.key) || event.altKey || event.metaKey || event.ctrlKey) return
    event.preventDefault()
    if (!group.classList.contains('open')) trigger.click()
    const links = [...group.querySelectorAll<HTMLAnchorElement>('.dd-p a')].filter(a=>a.getClientRects().length)
    const i = links.findIndex(a=>a===document.activeElement)
    const next = event.key==='ArrowDown' ? i+1 : i<0 ? links.length-1 : i-1
    links[(next+links.length)%links.length]?.focus()
  })
}
document.addEventListener('focusin', e => {
  const node = e.target as HTMLElement
  if (!nav.contains(node) && node!==menu) set(false)
  shut(node.closest<HTMLElement>('.dd') ?? undefined)
  if (lang?.open && !lang.contains(node)) lang.open=false
})
document.addEventListener('click', e => {
  if (!(e.target as HTMLElement).closest('header')) set(false)
})
// A page kept by the browser must not come back with its menus open
addEventListener('pagehide', () => { if (lang) lang.open = false; set(false) })
// After a new release an open page can ask for a file that is gone. Load the new page once, never over a form
export const home = document.querySelector<HTMLAnchorElement>('.logo')!.pathname
export let reloading = false
let leaving = 0
// Leaving a page also stops its files from loading. That is not a missing file, and must not cancel the visitor's own step
addEventListener('beforeunload', () => { leaving = performance.now() })
addEventListener('pageshow', () => { leaving = 0; reloading = false })
addEventListener('vite:preloadError', () => {
  if (leaving && performance.now() - leaving < 8000) { reloading = true; return }
  try { if (document.querySelector('dialog[open]') || sessionStorage.getItem('alx-reload')) return; sessionStorage.setItem('alx-reload', '1') } catch { return }
  reloading = true; location.reload()
})
// On a phone the WhatsApp button steps aside while reading down the page
const wa = document.querySelector('.wa'); let was0 = scrollY
if (wa) { const step = () => { const y = scrollY, end = document.querySelector('.wa-line')?.getBoundingClientRect().top ?? 1e9; if (Math.abs(y - was0) > 6 || y < 300 || end < innerHeight) { wa.classList.toggle('away', innerWidth <= 900 && (y > was0 || y < 300 || end < innerHeight)); was0 = y } }; addEventListener('scroll', step, { passive: true }); step() }
const sky = document.querySelector<HTMLCanvasElement>('.bg canvas')
// Blueprint and light are still drawings in the stylesheet; only classic and data hall draw with the graphics card
// Leaving the page while the look is still loading must not raise an unhandled error
if (theme === 'astra' && !root.hasAttribute('data-client')) void import('./astra').then(m => m.startAstra()).catch(() => {})
if (sky && (theme === 'classic' || theme === 'datahall')) { const run = () => import('./backdrop').then(m => m.startBackdrop(sky, theme)).catch(() => {}); 'requestIdleCallback' in window ? requestIdleCallback(run, { timeout: 900 }) : setTimeout(run, 120) }
// One not found page serves every language
const lost = location.pathname.match(/^\/(ar|ur|zh)\//)?.[1], found = lost && document.querySelector<HTMLElement>(`[data-404="${lost}"]`)
if (found) { document.querySelectorAll<HTMLElement>('[data-404]').forEach(x => { x.hidden = x !== found }); document.title = `${found.querySelector('h1')!.textContent}, ALI LABS X` }
// Links from the earlier one-page site
const moved: Record<string, string> = { solutions: 'solutions/', services: 'products/#services', products: 'products/', approach: 'approach/', infrastructure: 'approach/', founder: 'company/', team: 'company/#team', company: 'company/', 'nova-bots': 'products/#nova-bots', nova: 'products/#nova', loco: 'products/#loco', storeloom: 'products/#storeloom' }
const was = moved[location.hash.slice(1)]
if (was && /^\/(ar\/|ur\/|zh\/)?(index\.html)?$/.test(location.pathname)) location.replace(location.pathname.replace('index.html', '') + was)
