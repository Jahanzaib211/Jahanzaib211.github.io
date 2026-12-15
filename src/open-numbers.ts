// The open numbers rent calculator. It reads the list prices embedded in the page, so it works with no server at all.
type Tool = { k: string; name: string; p: number; per: 'person' | 'share' | 'fixed' }
const D: { oktaMin: number; tools: Tool[] } = JSON.parse(document.getElementById('on-data')!.textContent!)
const form = document.querySelector<HTMLFormElement>('#on-calc')
if (form) {
  const box = form.querySelector<HTMLElement>('#on-tools')!, out = form.querySelector<HTMLElement>('#on-out')!
  box.innerHTML = D.tools.map(t => `<label><input type="checkbox" name="tool" value="${t.k}" checked><span>${t.name}</span></label>`).join('')
  const usd = (x: number) => '$' + Math.round(x).toLocaleString('en-US')
  const draw = () => {
    const f = new FormData(form), n = Math.max(1, Math.round(Number(f.get('people')) || 1))
    const share = Math.min(100, Math.max(0, Number(f.get('share')) || 0)) / 100, rise = Math.max(0, Number(f.get('rise')) || 0) / 100
    const on = new Set(f.getAll('tool').map(String)), seats = Math.max(2, Math.round(n * share))
    let m = 0
    for (const t of D.tools) {
      if (!on.has(t.k)) continue
      m += t.per === 'person' ? n * t.p : t.per === 'share' ? seats * t.p : t.p
      if (t.k === 'sso') m += Math.max(0, D.oktaMin / 12 - n * t.p)
    }
    const actual = Number(f.get('actual')), own = actual > 0
    if (own) m = actual
    const y = m * 12, over = (k: number) => Array.from({ length: k }, (_, i) => y * (1 + rise) ** i).reduce((a, b) => a + b, 0)
    out.innerHTML = `<div class="ix-scroll" tabindex="0" role="region" aria-label="Your rent"><table class="ix-table ix-cost"><thead><tr><th scope="col">Per month</th><th scope="col">Per year</th><th scope="col">Over 3 years</th><th scope="col">Over 5 years</th><th scope="col">Per person a month</th></tr></thead><tbody><tr><td>${usd(m)}</td><td>${usd(y)}</td><td>${usd(over(3))}</td><td>${usd(over(5))}</td><td>${usd(m / n)}</td></tr></tbody></table></div><p class="ix-note">${own ? 'Using your own monthly bill.' : `${on.size} tools at list price for ${n.toLocaleString('en-US')} people, with ${seats} customer platform and help desk seats.`} Totals over several years include the yearly rise you entered.</p>`
  }
  form.addEventListener('input', draw)
  form.addEventListener('submit', e => e.preventDefault())
  draw()
}
export {}
