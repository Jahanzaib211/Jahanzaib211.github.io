import './style.css'
import './studio.css'
import { home, reloading } from './shell'
import { startAssist } from './assist'
import { startConsent } from './consent'
import { startDemos, attach } from './demos'
const root = document.documentElement
// The client space is private. Nothing is counted or suggested there
const client = root.hasAttribute('data-client')
if (!client && document.getElementById('lead-text')) startAssist()
if (!client) startConsent()
const canvas = document.querySelector<HTMLCanvasElement>('#world')
if (canvas) {
  startDemos()
  const off = () => root.classList.add('no3d')
  const gl = root.classList.contains('has-webgl') || (!root.classList.contains('no3d') && (() => { try { const g = document.createElement('canvas').getContext('webgl2'); g?.getExtension('WEBGL_lose_context')?.loseContext(); return !!g } catch { return false } })())
  const start = () => import('./scene').then(m => { attach(m.createWorld(canvas, matchMedia('(prefers-reduced-motion:reduce)').matches)); root.classList.add('ready'); dispatchEvent(new Event('world-ready')) }).catch(off)
  // The words come first. The model follows once the page has settled
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 200)), go = () => setTimeout(idle, innerWidth < 900 ? 500 : 60)
  if (!gl) off(); else if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true })
}
// The AI infrastructure tools load only on their pages
if (document.getElementById('infra-data')) import('./infra').catch(() => {})
if (document.getElementById('on-data')) import('./open-numbers').catch(() => {})
// Discovery form opens from every call to action; without JavaScript the links are plain email links
document.addEventListener('click', e => {
  const a = (e.target as HTMLElement).closest<HTMLElement>('[data-lead]')
  if (!a || !('showModal' in HTMLDialogElement.prototype)) return
  e.preventDefault()
  const sol = a.dataset.lead === 'sol' ? Number(a.dataset.sol ?? document.querySelector<HTMLInputElement>('[name=sol]:checked')?.value ?? 0) : null
  import('./lead').then(m => m.openLead(sol === null ? a.dataset.lead! : 'Solution', sol, a)).catch(() => { if (!reloading) location.href = `${home}contact/` })
})
if (document.querySelector('#plan .cost-compare')) void import('./pricing').catch(() => {})

for (const button of document.querySelectorAll<HTMLButtonElement>('.terminal button')) {
  const code = button.nextElementSibling as HTMLElement
  const label = button.textContent
  let timer = 0
  button.hidden = false
  button.onclick = async () => {
    clearTimeout(timer)
    try {
      await navigator.clipboard.writeText(code.textContent!)
      button.textContent = button.dataset.copied!
    } catch {
      window.getSelection()?.selectAllChildren(code)
      button.textContent = button.dataset.manual!
    }
    timer = window.setTimeout(() => button.textContent = label, 2500)
  }
}
