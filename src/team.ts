import './team.css'

// No credentials, directory records or staff identifiers in storage, URLs or analytics.
type Service = { name: string; group: string; text: string; vector: string; url: string }
type Result = { state: 'signed-out' | 'restricted' | 'active'; items?: Service[] }
const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById('team-' + id) as T
const panel = byId('directory'), welcome = byId('login'), message = byId('message'), container = byId('items')
const find = byId<HTMLInputElement>('find'), category = byId<HTMLSelectElement>('category')
const api = 'https://crm.alilabsx.com/api/method/alx_crm.team_resources.directory'
let catalog: Service[] = []
let generation = 0
let refreshing: AbortController | undefined
function service(value: unknown): value is Service {
  if (typeof value !== 'object' || value === null) return false
  const s = value as Service
  if (![s.name,s.group,s.text,s.vector,s.url].every(x => typeof x === 'string' && x.length > 0 && x.length < 1024)) return false
  if (!/^[MmLlHhVvAaCcQqTtSsZz0-9., -]+$/.test(s.vector)) return false
  try {
    const u = new URL(s.url)
    if (u.username || u.password || u.search || u.port && s.group !== 'On this server') return false
    if (u.hash && !(u.hostname === 'alilabsx.com' && u.hash === '#checker')) return false
    if (u.hostname === 'github.com') return u.protocol === 'https:' && /^\/(Ali-Labs-X|Jahanzaib211)\/[a-z0-9._-]+(?:\/actions)?$/i.test(u.pathname)
    if (u.hostname === 'dash.cloudflare.com') return u.protocol === 'https:' && u.pathname === '/'
    if (s.group === 'On this server') return u.protocol === 'http:' && u.hostname === '127.0.0.1' && !!u.port && u.pathname === '/'
    return u.protocol === 'https:' && !u.port && (u.hostname === 'alilabsx.com' || /^[a-z0-9-]+\.alilabsx\.com$/.test(u.hostname))
  } catch { return false }
}
function clear() {
  ++generation
  refreshing?.abort()
  catalog = []
  container.replaceChildren()
  find.value = ''
  category.replaceChildren(new Option('All groups', ''))
  byId('count').textContent = ''
  panel.hidden = true
  welcome.hidden = false
  byId('enter').hidden = true
  byId('retry').hidden = true
  byId('switch').hidden = true
  message.textContent = 'Checking your session…'
}
function error(text: string, restricted = false) {
  clear()
  message.textContent = text
  byId('enter').hidden = restricted
  byId('switch').hidden = !restricted
  byId('retry').hidden = restricted
}
function icon(vector: string) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg'), path = document.createElementNS(ns, 'path')
  svg.setAttribute('viewBox','0 0 32 32')
  svg.setAttribute('aria-hidden','true')
  path.setAttribute('d',vector)
  svg.append(path)
  return svg
}
function draw() {
  const term = find.value.toLocaleLowerCase().trim()
  const rows = catalog.filter(x => (!category.value || x.group === category.value) && [x.name,x.group,x.text,new URL(x.url).hostname,new URL(x.url).pathname].join(' ').toLocaleLowerCase().includes(term))
  container.replaceChildren()
  byId('count').textContent = rows.length ? rows.length + (rows.length === 1 ? ' service' : ' services') : 'No matches. Try another name or group.'
  for (const group of new Set(rows.map(x => x.group))) {
    const h = document.createElement('h2'), list = document.createElement('ul')
    h.textContent = group
    container.append(h)
    const local = group === 'On this server'
    if (local) {
      const why = document.createElement('p')
      why.textContent = 'Use these links only at the ALI LABS X workstation. They open services on the computer you are using.'
      const details = document.createElement('details'), summary = document.createElement('summary')
      summary.textContent = 'Show workstation links'
      details.append(summary,list)
      container.append(why, details)
    } else container.append(list)
    for (const x of rows.filter(r => r.group === group)) {
      const li = document.createElement('li'), link = document.createElement('a'), content = document.createElement('div')
      const title = document.createElement('strong'), desc = document.createElement('span'), target = document.createElement('small')
      link.href = x.url
      link.target = '_blank'
      link.rel = 'noreferrer noopener'
      title.textContent = x.name
      desc.textContent = x.text
      const address = new URL(x.url)
      target.textContent = local ? 'Workstation only' : address.hostname === 'github.com' ? 'GitHub · ' + address.pathname.split('/')[2] : address.hostname
      content.append(title,desc,target)
      link.append(icon(x.vector),content)
      li.append(link)
      list.append(li)
    }
  }
}
async function refresh() {
  if (window.self !== window.top) { clear(); message.textContent = 'Open this page in its own window.'; return }
  if (document.hidden) return
  const request = ++generation
  refreshing?.abort()
  const abort = refreshing = new AbortController()
  const timeout = setTimeout(() => abort.abort(),12000)
  try {
    const response = await fetch(api, {credentials:'include', cache:'no-store', redirect:'error', signal:abort.signal})
    if (!response.ok) throw Error()
    const result: Result = (await response.json()).message
    if (request !== generation) return
    if (result.state === 'signed-out') { clear(); message.textContent = 'Sign in to see the services available to your role.'; byId('enter').hidden = false; return }
    if (result.state === 'restricted') { error('This account has no staff access. Contact your team administrator.', true); return }
    if (result.state !== 'active' || !Array.isArray(result.items) || !result.items.length || !result.items.every(service)) throw Error()
    if (JSON.stringify(catalog) === JSON.stringify(result.items)) return
    clear()
    catalog = result.items
    for (const group of new Set(catalog.map(x=>x.group))) category.add(new Option(group,group))
    welcome.hidden = true
    panel.hidden = false
    draw()
  } catch {
    if (request === generation) error('The directory could not be loaded. Check the connection and try again.')
  } finally { clearTimeout(timeout) }
}
find.addEventListener('input', draw)
category.addEventListener('change', draw)
byId('retry').addEventListener('click',refresh)
addEventListener('pagehide', clear)
addEventListener('pageshow', e=>{if (e.persisted) refresh()})
document.addEventListener('visibilitychange', () => document.hidden ? clear() : refresh())
setInterval(() => { if (!panel.hidden) refresh() }, 60000)
clear()
refresh()
export {}
