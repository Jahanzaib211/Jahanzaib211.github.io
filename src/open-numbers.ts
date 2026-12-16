// All calculations run locally. Keep amounts in cents until projecting price increases.
type Tool = { k: string; name: string; p: number; per: 'person' | 'share' | 'fixed' }
const data: {oktaMin:number; tools:Tool[]} = JSON.parse(document.getElementById('on-data')!.textContent!)
const form = document.querySelector<HTMLFormElement>('#on-calc')!
const element = (id: string) => document.getElementById('on-' + id)!
const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement
const amount = (name:string) => Math.round(field(name).valueAsNumber * 100)
const usd = (cents:number) => (cents < 0 ? '−' : '') + '$' + Math.round(Math.abs(cents) / 100).toLocaleString('en-US')
const exact = (cents:number) => (cents < 0 ? '−' : '') + '$' + (Math.abs(cents) / 100).toLocaleString('en-US',{maximumFractionDigits:2})
const out = element('out'), decision = element('decision')
const checkboxes = data.tools.map(tool => {
  const label = document.createElement('label'), input = document.createElement('input'), span = document.createElement('span')
  input.type = 'checkbox'
  input.defaultChecked = true
  input.name = 'tool'
  input.value = tool.k
  span.textContent = tool.name
  label.append(input,span)
  element('tools').append(label)
  return {tool,input}
})
function ownership(monthly:number) {
  const setup = field('setup'), recurring = field('ongoing')
  if (!setup.validity.valid || !recurring.validity.valid) {
    decision.textContent = 'Use nonnegative costs with at most two decimal places.'
    return
  }
  if (!setup.value || !recurring.value) {
    decision.textContent = 'Enter both ownership costs for a three-year comparison. Enter zero for a cost you do not expect.'
    return
  }
  const capex = amount('setup'), run = amount('ongoing'), delta = monthly-run
  const net = 36*delta - capex, months = delta > 0 ? Math.ceil(capex/delta) : null
  const payback = delta < 0 ? 'Running costs exceed the subscription.' :
    delta === 0 ? (capex ? 'There is no monthly reduction to recover the transition cost.' : 'Both choices cost the same.') :
    months === 0 ? 'Lower running costs start immediately.' :
    'Break-even in ' + months!.toLocaleString('en-US') + (months===1 ? ' month.' : ' months.')
  const heading = document.createElement('strong'), verdict = document.createElement('p'), details = document.createElement('p')
  heading.id='on-net'
  heading.textContent = net === 0 ? 'Equal cost over three years' : exact(Math.abs(net)) + (net>0 ? ' less' : ' more') + ' to switch over three years'
  verdict.textContent=payback
  details.textContent = 'Renewing costs ' + exact(monthly * 36) + '. Switching costs ' + exact(capex + 36 * run) + ' including transition.'
  decision.replaceChildren(heading,verdict,details)
}
function draw(){
  const actual = field('actual').value !== ''
  for (const {input} of checkboxes) input.disabled = actual
  field('share').disabled = actual
  const fields=['people','rise','actual',...actual?[]:['share']]
  if (fields.some(key=>!field(key).validity.valid)) {
    out.textContent='Check team size, percentage ranges and amounts. Enter whole people and nonnegative costs with up to two decimals.'
    decision.textContent='Correct the renewal inputs to continue.'
    return
  }
  const n=field('people').valueAsNumber
  const share = field('share').valueAsNumber / 100, rise = field('rise').valueAsNumber / 100
  const seats = !share ? 0 : Math.min(n,Math.max(2,Math.round(n * share)))
  const selected = checkboxes.filter(({input})=>input.checked)
  let m=0
  for (const {tool} of selected) {
    let line = Math.round(tool.p*100) * (tool.per==='person'?n:tool.per==='share'?seats:1)
    if (tool.k==='sso') line = Math.max(line,Math.round(data.oktaMin*100 / 12))
    m+=line
  }
  if(actual) m=amount('actual')
  const years=Array.from({length:5},(_,i)=>12*m*(1+rise)**i)
  const sum=(k:number)=>years.slice(0,k).reduce((a,b)=>a+b,0)
  const rows=[['Monthly',exact(m),'m'],['First year',usd(sum(1)),'year'],['Three years',usd(sum(3)),'three'],['Five years',usd(sum(5)),'five'],['Monthly per person',exact(Math.round(m/n)),'per']]
  const dl=document.createElement('dl'), note=document.createElement('p')
  for (const [name,value,key] of rows) {
    const line = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd')
    dt.textContent=name; dd.textContent=value; dd.id='on-'+key
    line.append(dt,dd); dl.append(line)
  }
  note.className='ix-note'
  const details=selected.filter(x=>x.tool.per==='share').map(({tool})=>tool.name+' seats '+seats)
  note.textContent=(actual ? 'Using your monthly amount.' :
    selected.length+' selected '+(selected.length===1?'tool.':'tools.')+(details.length ? ' '+details.join(' · ')+'.':'')) +
    ' At flat prices, five years would cost '+usd(m*60)+'.'
  out.replaceChildren(dl,note)
  ownership(m)
}
function choose(keys?:string[]){
  field('actual').value=''
  for (const {input,tool} of checkboxes) input.checked = !keys || keys.includes(tool.k)
  draw()
}
element('all').onclick=()=>choose()
element('none').onclick=()=>choose([])
element('example').hidden=false
element('example').onclick=()=>{
  form.reset()
  choose(['crm','desk'])
  document.getElementById('calculator')!.scrollIntoView({block:'start'})
  field('people').focus({preventScroll:true})
}
form.addEventListener('input',draw)
// The reset event fires before the form restores its defaults; a microtask can still see the old values.
form.addEventListener('reset',()=>setTimeout(draw))
form.addEventListener('submit',event=>event.preventDefault())
// Start a new visit from the guide with its two tools. Preserve restored form state on Back.
if (new URLSearchParams(location.search).get('example') === 'renewal' &&
    (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'navigate') {
  choose(['crm','desk'])
} else draw()
export {}
