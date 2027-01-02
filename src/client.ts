// Client space. All data comes from the console's client route; markup is built from text only.
import './client.css'
import { apiBase } from './api.mjs'

type Attrs = Record<string, unknown>
type Kid = unknown
type User = { id: string, clientId: string, email: string, name: string, role: 'owner' | 'member', totpOn: boolean, password?: boolean, google?: boolean }
type Methods = { google: boolean, reset: boolean }
type Me = { user: User, csrf: string, statement: string, accept: string, disclosure?: string }
type Doc = { id: string, title: string, kind: string, filename: string, sha256: string, size: number, status: string, createdAt: string, signedBy: string | null, signedAt: string | null, statement?: string, disclosure?: string }
type Milestone = { id: string, title: string, due: string | null, status: string, acceptedBy: string | null, acceptedAt: string | null }
type Project = { id: string, name: string, summary: string, stage: string, previewUrl: string | null, milestones: Milestone[], progress: number, updates: { text: string, at: string }[] }
type Invoice = { id: string, number: string, currency: string, amountMinor: number, due: string, status: string, documentId: string | null }
type Thread = { id: string, subject: string, status: string, updatedAt: string }
type Service = { id: string, product: string, label: string, url: string }
type Overview = { projects: Project[], documents: Doc[], invoices: Invoice[], threads: Thread[], services: Service[] }
type SigningRecord = { title: string, filename: string, name: string, email: string, sha256: string, statement: string, ip: string, agent: string, at: string, wording?: string, downloadedAt?: string | null }
type Platform = { at: string, items: { name: string, up: boolean }[] }
type ThreadDetail = { id: string, subject: string, status: string, updatedAt: string, messages: { side: string, author: string, text: string, at: string }[] }
type Page = [string, ...(HTMLElement | false | null | undefined)[]]
type Values = Record<string, string>

const API = apiBase(import.meta.env.VITE_LEAD_API) + '/client/'
const root = document.getElementById('client')!
// A framed copy is a clickjack on the signing flow, and GitHub Pages sends no frame header. The space is opened on its own.
const framed = (() => { try { return window.top !== window.self } catch { return true } })()
// An invitation leaves the address bar at once and stays only in this tab
const tokenOf = (hash: string) => hash.match(/^#\/join\/([A-Za-z0-9_-]{43})$/)?.[1] ?? ''
const keep = (t: string) => { try { t ? sessionStorage.setItem('alx-invite', t) : sessionStorage.removeItem('alx-invite') } catch { } }
let invite = tokenOf(location.hash)
if (invite) { keep(invite); history.replaceState(null, '', location.pathname) } else if (!location.hash) invite = sessionStorage.getItem('alx-invite') ?? ''
let me: Me | null = null, poll = 0, drawn = 0, methods: Methods = { google: false, reset: false }, mode: 'in' | 'up' | 'forgot' | 'reset' = location.hash === '#/signup' ? 'up' : 'in'
// A password reset link leaves the address bar at once and stays only in this page
let resetToken = location.hash.match(/^#\/reset\/([A-Za-z0-9_-]{43})$/)?.[1] ?? ''
if (resetToken) { history.replaceState(null, '', location.pathname); mode = 'reset' }
// What Google's return means, said in the site's words
const GOOGLE: Record<string, string> = { cancelled: 'Google sign in was cancelled. Please try again.', failed: 'Google could not confirm your address. Please try again.', terms: 'To create an account with Google, tick the box to accept the Terms of Service and Privacy Policy first.', totp: 'Your account uses two-step sign in. Sign in with your email, password and code.', closed: 'This account is not open. Contact your project lead.', suspended: 'This account is not open. Contact your project lead.', other: 'This email is linked to a different Google account.', email_already_exists: 'This email already has an account. Sign in instead.' }
const back = location.hash.match(/^#\/google\/([a-z_]{1,20})$/)?.[1]
if (back) { history.replaceState(null, '', location.pathname); mode = back === 'terms' ? 'up' : 'in' }
let gateNote = back ? GOOGLE[back] ?? GOOGLE.failed! : ''
// A failure that must stay on screen until the client acts on it
let notice = ''
const h = (t: string, a: Attrs = {}, ...kids: Kid[]): HTMLElement => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) if (k.startsWith('on')) e.addEventListener(k.slice(2), v as EventListener); else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, String(v)); e.append(...kids.flat().filter(x => x != null && x !== false) as (Node | string)[]); return e }
// Only a message the console sent may reach the client space. Anything else is our own fault, not the client's
const reason = (x: unknown) => x && typeof x === 'object' && 'code' in x ? String((x as { message?: string }).message ?? 'Something went wrong.') : 'Something went wrong.'
async function api<T = any>(path: string, body?: unknown): Promise<T> { const r = await fetch(API + path, body === undefined ? { credentials: 'include' } : { credentials: 'include', method: 'POST', headers: { 'content-type': 'application/json', 'x-csrf': me?.csrf ?? '' }, body: JSON.stringify(body) }), d = await r.json().catch(() => ({})) as { message?: string, code?: string }; if (!r.ok) { if (r.status === 401 && me) { me = null; gate() } throw Object.assign(new Error(d.message ?? 'Something went wrong.'), { code: d.code }) } return d as T }
// The site's date style, and a time without a colon
const stamp = (x: string, utc = false) => { const d = new Date(x), o = utc ? { timeZone: 'UTC' } : {}, day = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', ...o }); return x.length > 10 ? `${day}, ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', ...o }).replace(':', '.')}` : day }
const when = (x: string | null | undefined) => x ? stamp(x) : 'Date to be agreed'
const money = (i: Invoice) => new Intl.NumberFormat(undefined, { style: 'currency', currency: i.currency }).format(i.amountMinor / 100)
const TONE: Record<string, string> = { signed: 'ok', accepted: 'ok', paid: 'ok', answered: 'ok', awaiting: 'warn', review: 'warn', due: 'warn', waiting: 'warn' }, WORD: Record<string, string> = { awaiting: 'Needs your signature', review: 'Ready for your acceptance', waiting: 'With our team', shared: 'Shared', due: 'Due' }
const KIND: Record<string, string> = { contract: 'Contract', invoice: 'Invoice', nda: 'NDA', sow: 'SOW', dpa: 'DPA', report: 'Report' }, kindWord = (k: string) => KIND[k] ?? (k ? k[0].toUpperCase() + k.slice(1) : 'Document')
const pill = (s: string) => h('span', { class: 'pill ' + (TONE[s] ?? 'mute') }, WORD[s] ?? s[0].toUpperCase() + s.slice(1))
const card = (title: string, ...k: Kid[]) => h('section', { class: 'card' }, title && h('h2', {}, title), ...k), none = (t: string) => h('p', { class: 'mute' }, t)
const field = (label: string, name: string, a: Attrs = {}): HTMLElement[] => { const id = 'f-' + name; return [h('label', { for: id }, label), h(a.rows ? 'textarea' : 'input', { id, name, required: true, ...a })] }
function form(kids: Kid[], label: string, f: (v: Values, el: HTMLFormElement) => Promise<void> | void, button?: HTMLButtonElement): HTMLFormElement { const err = h('p', { class: 'err', role: 'alert' }), b = button ?? h('button', { class: 'btn' }, label) as HTMLButtonElement; return h('form', { onsubmit: async (e: Event) => { e.preventDefault(); b.disabled = true; err.textContent = ''; try { await f(Object.fromEntries(new FormData(e.target as HTMLFormElement)) as Values, e.target as HTMLFormElement) } catch (x) { err.textContent = reason(x) } b.disabled = false } }, ...kids, err, b) as HTMLFormElement }
function modal(title: string, kids: Kid[], label: string, f: (v: Values) => Promise<void>, button?: HTMLButtonElement): HTMLDialogElement { if (framed) return h('dialog', { hidden: true }) as HTMLDialogElement; const d = h('dialog', { 'aria-label': title }, h('h2', {}, title), form(kids, label, async v => { await f(v); d.close() }, button), h('button', { class: 'quiet', type: 'button', onclick: () => d.close() }, 'Cancel')) as HTMLDialogElement; d.addEventListener('close', () => d.remove()); root.append(d); d.showModal(); return d }
// The session is only set once the console confirms it. A failed check must not leave a half signed in page
// Once in, the next sign out comes back to sign in, not to the screen the person started from
const enter = async (r: Me) => { const session = await api<Me>('me'); mode = 'in'; me = { ...session, csrf: session.csrf || r.csrf }; invite = ''; keep(''); notice = ''; draw() }
function gate() {
  clearInterval(poll); root.querySelectorAll('dialog[open]').forEach(d => (d as HTMLDialogElement).close())
  const t = invite, note = gateNote; gateNote = ''
  const go = (to: typeof mode, label: string) => h('button', { class: 'quiet', type: 'button', onclick: () => { mode = to; gate() } }, label)
  const box = (title: string, sub: string, ...kids: Kid[]) => root.replaceChildren(h('div', { class: 'gate card' }, h('h1', {}, title), sub && h('p', { class: 'mute' }, sub), note && h('p', { class: 'err', role: 'alert' }, note), ...kids))
  const twice = (v: Values) => { if (v.password !== v.again) throw Object.assign(new Error('The passwords do not match.'), { code: 'mismatch' }) }
  const newPassword = (label = 'Password') => [...field(label, 'password', { type: 'password', minlength: 8, autocomplete: 'new-password' }), h('p', { class: 'mute hint' }, 'At least 8 characters. Common passwords are refused.'), ...field('Confirm password', 'again', { type: 'password', minlength: 8, autocomplete: 'new-password' })]
  if (t) return box('Welcome', 'Choose a password to open your space.', form([...field('Choose a password of at least 12 characters', 'password', { type: 'password', minlength: 12, autocomplete: 'new-password' }), ...field('Repeat it', 'again', { type: 'password', autocomplete: 'new-password' })], 'Open my space', async v => { twice(v); await enter(await api<Me>('join', { token: t, password: v.password })) }), h('button', { class: 'quiet', type: 'button', onclick: () => { invite = ''; keep(''); gate() } }, 'Sign in instead'))
  if (mode === 'reset') {
    const token = resetToken
    return box('Choose a new password', 'Your reset link works once, for 30 minutes.', form(newPassword('New password'), 'Save new password', async v => { twice(v); await api('password/reset', { token, password: v.password }); resetToken = ''; mode = 'in'; gateNote = ''; box('Password changed', 'You can now sign in with your new password.', go('in', 'Sign in')) }), go('in', 'Back to sign in'))
  }
  if (mode === 'forgot') {
    if (!methods.reset) return box('Forgot your password?', '', h('p', {}, 'Password reset by email is not switched on yet. Contact your project lead and we will help you back in.'), go('in', 'Back to sign in'))
    return box('Forgot your password?', 'Enter your email and we will send you a link to choose a new one.', form(field('Email', 'email', { type: 'email', autocomplete: 'email', placeholder: 'you@company.com' }), 'Send reset link', async v => { await api('password/forgot', { email: v.email }); box('Check your email', '', h('p', {}, 'If this email has an account, we have sent it a link to choose a new password. It works for 30 minutes.'), go('in', 'Back to sign in')) }), go('in', 'Back to sign in'))
  }
  if (mode === 'up') {
    const terms = h('input', { type: 'checkbox', name: 'terms', id: 'f-terms', required: true }) as HTMLInputElement
    const google = methods.google ? h('a', { class: 'btn alt google', href: API + 'google/start?terms=1', onclick: (e: Event) => { if (!terms.checked) { e.preventDefault(); gateNote = GOOGLE.terms!; gate() } } }, 'Sign up with Google') : null
    const f = form([...field('Your name', 'name', { autocomplete: 'name', maxlength: 120 }), ...field('Company', 'company', { autocomplete: 'organization', maxlength: 160, required: false }), ...field('Email', 'email', { type: 'email', autocomplete: 'email', maxlength: 200, placeholder: 'you@company.com' }), ...newPassword(), h('label', { class: 'check', for: 'f-terms' }, terms, ' I agree to the ', h('a', { href: '/terms.html', target: '_blank', rel: 'noopener' }, 'Terms of Service'), ' and ', h('a', { href: '/privacy.html', target: '_blank', rel: 'noopener' }, 'Privacy Policy'))], 'Create account', async v => {
      twice(v); if (!terms.checked) throw Object.assign(new Error('Please accept the Terms of Service and Privacy Policy to continue.'), { code: 'terms' })
      await enter(await api<Me>('register', { email: v.email, name: v.name, company: v.company ?? '', password: v.password, acceptedTerms: true }))
    })
    return box('Create a new account', 'Your own private space for projects, documents and invoices.', f, google && h('p', { class: 'mute or' }, 'or'), google, go('in', 'Already have an account? Sign in'))
  }
  const code = h('div', { hidden: true }, h('label', { for: 'f-code' }, 'Authenticator code'), h('input', { id: 'f-code', name: 'code', inputmode: 'numeric', pattern: '[0-9]{6}', autocomplete: 'one-time-code' }))
  const f = form([...field('Email', 'email', { type: 'email', autocomplete: 'username', placeholder: 'you@company.com' }), ...field('Password', 'password', { type: 'password', autocomplete: 'current-password' }), code], 'Sign in', async v => { try { await enter(await api<Me>('login', { email: v.email, password: v.password, code: v.code ?? '' })) } catch (x) { if ((x as { code?: string }).code === 'code_required') { code.hidden = false; code.querySelector<HTMLInputElement>('input')!.focus() } throw x } })
  const google = methods.google ? h('a', { class: 'btn alt google', href: API + 'google/start' }, 'Continue with Google') : null
  box('Client sign in', 'Sign in to your account.', f, google && h('p', { class: 'mute or' }, 'or'), google, go('forgot', 'Forgot your password?'), go('up', "Don't have an account? Sign up"))
}
const refresh = () => draw()
// A failure the client must see, said where it happened
const say = (x: unknown, where?: HTMLElement) => { const p = h('p', { class: 'err', role: 'alert' }, reason(x)), row = where?.closest('.row'); (row?.parentElement ?? where?.parentElement ?? root).append(p); return p }
function docRow(d: Doc): HTMLElement { return h('div', { class: 'row' }, h('div', {}, h('strong', {}, d.title), h('p', { class: 'mute' }, `${kindWord(d.kind)} added ${when(d.createdAt)}${d.signedBy ? ', signed by ' + d.signedBy + ' on ' + when(d.signedAt) : ''}`)), h('div', { class: 'acts' }, pill(d.status), h('a', { class: 'btn alt', href: `${API}documents/${d.id}/file` }, 'Download'), d.status === 'awaiting' && me!.user.role === 'owner' && h('button', { class: 'btn', onclick: () => sign(d) }, 'Sign'), d.status === 'signed' && h('button', { class: 'btn alt', onclick: (e: Event) => proof(d, e.currentTarget as HTMLElement) }, 'Signing record'))) }
// The fingerprint of the bytes, as the browser sees them. A document that is signed must be the document that was read.
const sha256 = async (bytes: ArrayBuffer): Promise<string> => [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(b => b.toString(16).padStart(2, '0')).join('')
async function sign(d: Doc): Promise<void> {
  const note = h('p', { class: 'mute' }, 'Downloading the document to check it…')
  const link = h('a', { class: 'btn', href: `${API}documents/${d.id}/file`, download: d.filename }, 'Download the document')
  const submit = h('button', { class: 'btn', disabled: true }, 'Sign document') as HTMLButtonElement
  let digest = ''
  // The engine owns the wording. Without it the document cannot be signed here.
  // The statement names the organisation and the fingerprint, so it is per document
  const statement = d.statement ?? me!.statement
  const disclosure = d.disclosure ?? me!.disclosure ?? ''
  // The statement names the fingerprint it belongs to. Another one means it is not this document's
  const names = Boolean(statement) && statement.includes(d.sha256.slice(0, 12))
  const dlg = modal('Sign ' + d.title, [note, link, h('p', {}, 'Download and read the document before you sign.'), disclosure ? h('p', { class: 'mute' }, disclosure) : h('p', { class: 'err', role: 'alert' }, 'The signing words are missing, so this document cannot be signed here.'), statement && names ? h('label', {}, h('input', { type: 'checkbox', name: 'agree', required: true }), statement) : h('p', { class: 'err', role: 'alert' }, statement ? 'The signing statement does not name this document, so it cannot be signed here.' : 'The signing statement is missing, so this document cannot be signed here.'), h('p', { class: 'mute' }, 'Document fingerprint, SHA-256'), h('p', { class: 'mono' }, d.sha256), ...field(`Type your name as ${me!.user.name}`, 'name', { autocomplete: 'off' }), ...field('Password', 'password', { type: 'password', autocomplete: 'current-password' })], 'Sign document', async v => { await api(`documents/${d.id}/sign`, { name: v.name, password: v.password, sha256: digest, agree: v.agree === 'on' }); refresh() }, submit)
  if (!statement || !disclosure || !names) { note.textContent = 'The engine did not send the words that belong to this document, so it cannot be signed here.'; return }
  if (!globalThis.crypto?.subtle) { note.textContent = 'This browser cannot check the document, so it cannot be signed here.'; return }
  try {
    const res = await fetch(`${API}documents/${d.id}/file`, { credentials: 'include' })
    if (!res.ok) throw new Error('The document could not be downloaded, so it cannot be signed.')
    const body = await res.arrayBuffer()
    digest = await sha256(body)
    // The file the client reads is the file that was checked
    const url = URL.createObjectURL(new Blob([body], { type: 'application/pdf' }))
    link.setAttribute('href', url)
    dlg.addEventListener('close', () => URL.revokeObjectURL(url))
    if (digest !== d.sha256) { note.textContent = 'This copy does not match the fingerprint the server holds, so it cannot be signed.'; return }
    note.textContent = 'Checked: this copy matches the fingerprint the server holds.'
    submit.disabled = false
  } catch (x) { note.textContent = reason(x) }
}
async function proof(d: Doc, where: HTMLElement): Promise<void> { try { const c = await api<SigningRecord>(`documents/${d.id}/signing-record`), x = h('dialog', { 'aria-label': 'Signing record' }, h('h2', {}, 'Signing record'), ...[['Document', c.title], ['Signed by', `${c.name}, ${c.email}`], ['Time, UTC', stamp(c.at, true)], ['Document downloaded', c.downloadedAt ? stamp(c.downloadedAt, true) : 'Not recorded'], ['Statement', c.statement], ['Fingerprint', c.sha256], ['Network address (may be unavailable)', c.ip], ['Browser', c.agent]].map(([a, b]) => h('p', {}, h('strong', {}, a + '  '), h('span', { class: 'mono' }, b))), c.wording && h('p', { class: 'mute' }, c.wording), h('p', { class: 'mute' }, 'Keep this record. You can ask us for a copy at any time.'), h('button', { class: 'btn', onclick: () => x.close() }, 'Close')) as HTMLDialogElement; x.addEventListener('close', () => x.remove()); root.append(x); x.showModal() } catch (x) { say(x, where) } }
const V: Record<string, (id?: string) => Promise<Page>> = {
  async cli() {
    const status = h('p', { role:'status', class:'mute' })
    const value = h('code', {class:'pilot-code', dir:'ltr'})
    let timer = 0
    const action = (title:string, path:string) => h('button', { class: path === 'code' ? 'btn' : 'quiet', onclick: async () => {
      const buttons = panel.querySelectorAll('button')
      buttons.forEach(b => b.disabled = true)
      value.textContent = ''
      clearTimeout(timer)
      status.textContent = 'Contacting ALX…'
      try {
        const response = await api<{code?:string}>('cli/'+path, {})
        if (path === 'code') {
          if (!response.code || !/^[A-Za-z0-9_-]{32}$/.test(response.code)) throw new Error('The CLI service is unavailable.')
          value.textContent = response.code
          status.textContent = 'Paste this code into your terminal within five minutes. Never share it.'
          timer = window.setTimeout(() => {
            value.textContent = ''
            status.textContent = 'Code expired. Request another if needed.'
          },300000)
        } else status.textContent = 'Access from this session has been revoked.'
      } catch (error) { status.textContent = reason(error) }
      finally { buttons.forEach(b => b.disabled = false) }
    } },title)
    const panel = card('Authorize the pilot',
      none('Run alx-r5 platform in a terminal. Each approved launch records your account, the release and time. The launcher does not send command arguments or machine inventory.'),
      none('Access lasts up to one hour and ends on sign out. A new code replaces this session’s previous grant.'),
      h('div',{class:'row'}, action('Get one-time code','code'),action('Revoke access','revoke')),value,status)
    return ['ALX CLI',card('Linux R5 preview',none('For Debian-based Linux on x86-64 with glibc 2.39 or later. Protected system commands need a matching local ALX service.'),
      h('div',{class:'row'},h('a',{class:'btn',href:'/downloads/alx-cli-r5_0.1.0~r5_amd64.deb',download:'alx-cli-r5_0.1.0~r5_amd64.deb'},'Download for Linux'),h('a',{href:'/ai-infrastructure/cli/install/'},'Installation guide'))),panel]
  },
  async ''() { const o = await api<Overview>('overview'), todo = [...o.documents.filter(d => d.status === 'awaiting').map(docRow), ...o.projects.flatMap(p => p.milestones.filter(m => m.status === 'review').map(m => h('div', { class: 'row' }, h('div', {}, h('strong', {}, m.title), h('p', { class: 'mute' }, p.name)), h('a', { class: 'btn', href: '#/projects/' + p.id }, 'Review'))))]
    const n = (t: string, v: number, l: string) => h('a', { class: 'card', href: l }, h('span', { class: 'mute' }, t), h('div', { class: 'big' }, String(v)))
    return ['Welcome, ' + me!.user.name, h('a',{class:'pilot-access',href:'#/cli'},h('img',{src:'/brand/alx-cli-mark.svg',width:42,height:42,alt:''}),h('strong',{},'ALX CLI'),h('span',{},'Download and sign in ↗')), h('div', { class: 'grid' }, n('Projects', o.projects.filter(p => p.stage !== 'closed').length, '#/projects'), n('To sign', o.documents.filter(d => d.status === 'awaiting').length, '#/documents'), n('Invoices due', o.invoices.filter(i => i.status === 'due').length, '#/invoices'), n('Open conversations', o.threads.filter(t => t.status !== 'closed').length, '#/messages')), card('Waiting for you', ...(todo.length ? todo : [none('Nothing is waiting for you.')])), card('Latest progress', ...(o.projects.flatMap(p => p.updates.slice(0, 3).map(u => ({ ...u, p }))).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6).map(u => h('div', { class: 'row' }, h('div', {}, h('p', {}, u.text), h('p', { class: 'mute' }, `${u.p.name}, ${when(u.at)}`)))))), me!.user.password === false && card('Set a password', h('p', {}, 'Signing a document and accepting a milestone ask for your password.'), h('a', { class: 'btn', href: '#/security' }, 'Set it now')), !me!.user.totpOn && card('Protect your account', h('p', {}, 'Two-step sign-in is off.'), h('a', { class: 'btn', href: '#/security' }, 'Turn it on'))] },
  async projects(id) { if (id) { const p = await api<Project>('projects/' + id), steps = ['discover', 'architect', 'engineer', 'deploy', 'validate', 'enable']
      return [p.name, card('', h('p', {}, p.summary), h('p', { class: 'mute' }, 'Stage ', h('strong', {}, p.stage), steps.includes(p.stage) ? `, ${steps.indexOf(p.stage) + 1} of ${steps.length}` : ''), h('progress', { max: 100, value: p.progress, 'aria-label': 'Accepted milestones' }), h('p', { class: 'mute' }, `${p.progress}% of milestones accepted`), p.previewUrl && h('a', { class: 'btn', href: p.previewUrl, target: '_blank', rel: 'noopener noreferrer' }, 'Watch the live build')), card('Milestones', ...(p.milestones.length ? p.milestones.map(m => h('div', { class: 'row' }, h('div', {}, h('strong', {}, m.title), h('p', { class: 'mute' }, m.acceptedAt ? `Accepted by ${m.acceptedBy}, ${when(m.acceptedAt)}` : when(m.due))), h('div', { class: 'acts' }, pill(m.status), m.status === 'review' && me!.user.role === 'owner' && h('button', { class: 'btn', onclick: () => modal('Accept ' + m.title, [h('p', {}, me!.accept), ...field('Password', 'password', { type: 'password', autocomplete: 'current-password' })], 'Accept', async v => { await api(`milestones/${m.id}/accept`, { password: v.password }); refresh() }) }, 'Accept')))) : [none('No milestones yet.')])), card('Progress', ...(p.updates.length ? p.updates.map(u => h('div', { class: 'row' }, h('div', {}, h('p', {}, u.text), h('p', { class: 'mute' }, when(u.at))))) : [none('No updates yet.')])), card('Ask about this project', ask(p.id))] }
    const o = await api<Overview>('overview'); return ['Projects', h('div', { class: 'grid' }, ...o.projects.map(p => h('a', { class: 'card', href: '#/projects/' + p.id }, h('h2', {}, p.name), pill(p.stage), h('p', { class: 'mute' }, p.summary), h('progress', { max: 100, value: p.progress, 'aria-label': 'Progress' })))), !o.projects.length && none('No projects yet.')] },
  async documents() { const o = await api<Overview>('overview'); return ['Documents', card('', ...(o.documents.length ? o.documents.map(docRow) : [none('No documents yet.')]))] },
  async invoices() { const o = await api<Overview>('overview'); return ['Invoices', card('', ...(o.invoices.length ? o.invoices.map(i => h('div', { class: 'row' }, h('div', {}, h('strong', {}, i.number), h('p', { class: 'mute' }, 'Due ' + when(i.due))), h('div', { class: 'acts' }, h('strong', {}, money(i)), pill(i.status), i.documentId && h('a', { class: 'btn alt', href: `${API}documents/${i.documentId}/file` }, 'Download')))) : [none('No invoices yet.')]))] },
  async messages(id) { if (id) { const t = await api<ThreadDetail>('threads/' + id); return [t.subject, card('', ...t.messages.map(m => h('div', { class: 'msg ' + m.side }, h('strong', {}, m.author), h('span', { class: 'mute' }, '  ' + when(m.at)), h('div', {}, m.text))), form(field('Reply', 'text', { rows: 4, maxlength: 8000 }), 'Send', async v => { await api(`threads/${id}/messages`, v); refresh() }))] }
    const o = await api<Overview>('overview'); return ['Messages', card('', ...(o.threads.length ? o.threads.map(t => h('div', { class: 'row' }, h('div', {}, h('a', { href: '#/messages/' + t.id }, t.subject), h('p', { class: 'mute' }, when(t.updatedAt))), pill(t.status))) : [none('No messages yet.')])), card('New message', ask())] },
  async services() { const [o, s] = await Promise.all([api<Overview>('overview'), api<Platform>('platform')]); return ['Your systems', card('', ...(o.services.length ? o.services.map(x => h('div', { class: 'row' }, h('div', {}, h('strong', {}, x.label), h('p', { class: 'mute' }, x.product)), h('a', { class: 'btn', href: x.url, target: '_blank', rel: 'noopener noreferrer' }, 'Open'))) : [none('No systems yet.')])), card('Platform status', ...s.items.map(x => h('div', { class: 'row' }, h('strong', {}, x.name), h('span', { class: 'pill ' + (x.up ? 'ok' : 'bad') }, x.up ? 'Available' : 'Unavailable'))), h('p', { class: 'mute' }, 'Checked ' + when(s.at)))] },
  async security() { return ['Security', card('Two-step sign-in', me!.user.totpOn ? h('p', { class: 'ok' }, 'On') : h('button', { class: 'btn', onclick: async (e: Event) => { const btn = e.currentTarget as HTMLElement, box = btn.parentNode!; try { const r = await api<{ secret: string, uri: string }>('totp', {}); box.replaceChildren(h('h2', {}, 'Two-step sign-in'), h('p', {}, 'Add this key to your authenticator app, then enter the code.'), h('p', { class: 'mono' }, r.secret), h('a', { href: r.uri }, 'Open in an authenticator app'), form(field('Code', 'code', { inputmode: 'numeric', pattern: '[0-9]{6}' }), 'Turn on', async v => { await api('totp/confirm', v); me = await api<Me>('me'); refresh() })) } catch (x) { say(x, btn) } } }, 'Set up')), card('Password', h('p', { class: 'mute' }, me!.user.password ? 'Signing and accepting ask for your password.' : 'You have no password yet. Signing a document and accepting a milestone ask for one, so set it now.'), form([...(me!.user.password ? field('Current password', 'current', { type: 'password', autocomplete: 'current-password' }) : []), ...field('New password of at least 8 characters', 'password', { type: 'password', minlength: 8, autocomplete: 'new-password' }), ...field('Repeat it', 'again', { type: 'password', autocomplete: 'new-password' })], me!.user.password ? 'Change password' : 'Set password', async v => { if (v.password !== v.again) throw Object.assign(new Error('The passwords are different.'), { code: 'mismatch' }); await api('password', { password: v.password, ...(v.current ? { current: v.current } : {}) }); me = await api<Me>('me'); refresh() })), card('Account', h('p', {}, me!.user.email), h('p', { class: 'mute' }, me!.user.role === 'owner' ? 'Authorized signatory' : 'Member'), me!.user.google && h('p', { class: 'mute' }, 'You can also sign in with Google.'))] },
}
const ask = (projectId?: string) => form([...field('Subject', 'subject', { maxlength: 160 }), ...field('Message', 'text', { rows: 4, maxlength: 8000 })], 'Send', async v => { const t = await api<Thread>('threads', { ...v, projectId: projectId ?? null }); location.hash = '#/messages/' + t.id })
async function draw(quiet?: boolean): Promise<void> {
  if (!me) return gate()
  const mine = ++drawn, [, page = '', id] = location.hash.split('/'), view = Object.hasOwn(V, page) ? V[page] : V['']
  let out: Page; try { out = await view(id) } catch (x) { if (!me || quiet) return; out = ['Not available', none(reason(x))] }
  if (mine !== drawn || !me) return
  const [title, ...kids] = out, items: [string, string][] = [['', 'Overview'], ['cli','ALX CLI'], ['projects', 'Projects'], ['documents', 'Documents'], ['invoices', 'Invoices'], ['messages', 'Messages'], ['services', 'Systems'], ['security', 'Security']]
  const head = h('h1', { tabindex: '-1' }, title)
  root.replaceChildren(h('div', { class: 'bar' }, h('nav', { 'aria-label': 'Client space' }, ...items.map(([k, t]) => h('a', { href: '#/' + k, 'aria-current': page === k ? 'page' : null }, t))), h('button', { class: 'quiet', onclick: async () => { try { await api('logout', {}) } catch (x) { if (!me) return; notice = reason(x); root.querySelector('.view')?.prepend(h('p', { class: 'err', role: 'alert' }, notice)); return } notice = ''; me = null; history.replaceState(null, '', location.pathname); gate() } }, 'Sign out')), h('section', { class: 'view' }, head, notice && h('p', { class: 'err', role: 'alert' }, notice), ...kids.filter((k): k is HTMLElement => Boolean(k))))
  document.title = title + ', ALI LABS X'; if (!quiet) head.focus({ preventScroll: true })
  clearInterval(poll); if (page === 'cli') return; poll = setInterval(() => { const a = document.activeElement; if (!document.hidden && !document.querySelector('dialog[open]') && !(a && /INPUT|TEXTAREA/.test(a.tagName)) && ![...root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input,textarea')].some(x => x.value)) draw(true) }, 20000)
}
// A hash that is not a join token ends the invitation
addEventListener('hashchange', () => { const t = tokenOf(location.hash); if (t) { invite = t; me = null; history.replaceState(null, '', location.pathname) } else invite = ''; draw() })
const begin = async () => { try { methods = await api<Methods>('methods') } catch { } if (framed) { root.replaceChildren(h('div', { class: 'gate card' }, h('h1', {}, 'Client space'), h('p', {}, 'This space is meant to be opened on its own, not inside another site.'))); return } if (!invite && !resetToken) { try { me = await api<Me>('me') } catch (x) { me = null; if ((x as { code?: string }).code !== 'signed_out') { root.replaceChildren(h('div', { class: 'gate card' }, h('h1', {}, 'Client space'), h('p', { role: 'alert' }, 'The client space is not answering right now. Please try again in a moment.'), h('button', { class: 'btn', onclick: () => void begin() }, 'Try again'))); return } } } draw() }
void begin()
