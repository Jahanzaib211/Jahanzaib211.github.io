const select = (id: string) => document.querySelector<HTMLSelectElement>('#' + id)!
const scope = document.querySelector<HTMLElement>('#plan')!
const project = select('project')
const requested = new URLSearchParams(location.search).get('product')
if (requested && Array.from(project.options).some(o => o.value === requested)) project.value = requested
const rows = scope.querySelectorAll<HTMLElement>('.cost-results div')
const results = scope.querySelector<HTMLElement>('.cost-results')!
const notice = results.querySelector('p')!
const inputs = Array.from(scope.querySelectorAll<HTMLInputElement>('input[type=number]'))

function update() {
  const quote = scope.querySelector<HTMLAnchorElement>('#quote')!
  const work = Array.from(scope.querySelectorAll<HTMLInputElement>('input:checked'), i => i.value)
  const host = select('host')
  const summary = scope.querySelector<HTMLOutputElement>('.scope-summary')!
  const labels = Array.from(scope.querySelectorAll<HTMLInputElement>('input:checked'), i => i.labels![0].textContent!.trim())
  summary.value = [project.selectedOptions[0].text, ...labels, host.selectedOptions[0].text].join(' · ')
  const brief = ['Pricing', project.value === 'custom' ? 'Custom' : project.selectedOptions[0].text, ...work, host.value].join(' · ')
  quote.dataset.lead = brief
  quote.href = quote.href.split('?')[0] + '?subject=' + encodeURIComponent(brief)

  const invalid = inputs.some(i => !i.validity.valid)
  const empty = inputs.every(i => !i.value)
  notice.hidden = !invalid && !empty
  notice.textContent = (invalid ? results.dataset.error : results.dataset.empty)!
  rows.forEach(row => row.hidden = !notice.hidden)
  if (!notice.hidden) return
  const [rent, setup, running] = inputs.map(i => Math.round(Number(i.value) * 100))
  const months = 12 * Number(select('years').value)
  const totals = [rent * months, setup + running * months]
  const fmt = new Intl.NumberFormat(document.documentElement.lang, {style:'currency',currency:select('currency').value})
  rows.forEach((row, i) => {
    row.querySelector('output')!.value = fmt.format(totals[i] / 100)
    row.querySelector('i')!.style.transform = 'scaleX(' + totals[i] / Math.max(1, ...totals) + ')'
  })
}
// Never pass the comparison inputs into the lead request.
scope.addEventListener('input', update)
window.addEventListener('pageshow', update)
update()
export {}
