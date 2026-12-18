import { gsap } from 'gsap'
import copy from '../content/astra.json'
import { orbit } from './orbit'
import './astra.css'

const root = document.documentElement
const lang = root.lang.split('-')[0] as keyof typeof copy
const t = copy[lang] ?? copy.en
const home = document.querySelector<HTMLAnchorElement>('header a.logo')!.pathname
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const el = <K extends keyof HTMLElementTagNameMap>(tag:K, cls:string, text = '') => {
  const node = document.createElement(tag)
  node.className = cls
  node.textContent = text
  return node
}
function button(cls:string, text:string, action:()=>void) {
  const b = el('button',cls,text)
  b.type='button'
  b.onclick=action
  return b
}
const link = (text:string,url:string) => {
  const a=el('a','a-destination',text)
  a.href=url
  return a
}
function reveal(node:HTMLElement) {
  if(!motion.matches) gsap.fromTo(node,{y:12,opacity:.3},{y:0,opacity:1,duration:.36,ease:'power2.out',overwrite:true,clearProps:'transform,opacity'})
}
function guide() {
  const modal=el('dialog','a-guide')
  modal.setAttribute('aria-labelledby','a-question')
  const title=el('h2','',t[3]);title.id='a-question'
  const area=el('div','a-options')
  const controls=el('div','a-controls')
  const close=button('a-close','×',()=>modal.close())
  close.setAttribute('aria-label',t[7])
  const progress=el('span','a-step')
  controls.append(progress,close)
  const urls=[home+'solutions/#solutions',home+'products/#directory','/open-numbers/?example=renewal#calculator']
  function stage(n=-1) {
    progress.textContent=n<0?'01   —   02':'02   —   02'
    title.textContent=n<0?t[3]:t[n+4]
    area.replaceChildren()
    if(n<0){
      urls.forEach((_,i)=>area.append(button('a-option',t[i+4],()=>stage(i))))
    } else {
      const go=link(n===2?t[14]:t[19],urls[n])
      if(n===2)go.hreflang='en'
      area.append(el('p','',t[n+15]),go,button('a-back',t[18],()=>stage()))
    }
    if(modal.open) { title.focus();reveal(area) }
  }
  title.tabIndex=-1
  modal.append(controls,title,area)
  document.body.append(modal)
  return ()=>{stage(); modal.showModal();title.focus();reveal(area)}
}
function tools(open:()=>void) {
  const bar=el('div','a-bar')
  const status=el('div','a-status')
  status.setAttribute('role','status')
  let timer=0
  const copyButton=button('a-copy',t[8], async ()=>{
    const url=new URL(location.href)
    // Copy public navigation only. Never include query data from lead forms.
    const theme=url.searchParams.get('theme')
    url.search=''
    if(theme==='astra')url.searchParams.set('theme','astra')
    if(!document.getElementById(url.hash.slice(1)))url.hash=''
    try {
      await navigator.clipboard.writeText(url.href)
      status.textContent=t[9]
      reveal(status)
      clearTimeout(timer);timer=window.setTimeout(()=>status.textContent='',3000)
    } catch { window.prompt(t[10],url.href) }
  })
  bar.append(button('a-tour',t[2],open),copyButton)
  document.querySelector('footer')?.prepend(bar)
  document.body.append(status)
}
function homeScene(hero:HTMLElement, open:()=>void){
  hero.classList.add('a-intro')
  const wrap=hero.querySelector<HTMLElement>('.wrap')!
  const original=wrap.querySelector('h1')!
  const desc=wrap.querySelector('p')!
  const row=wrap.querySelector<HTMLElement>('.row')!
  const heading=el('h1','a-head')
  heading.append(el('span','',t[0]),el('span','',t[1]))
  const originalCopy=el('aside','a-note')
  originalCopy.append(el('strong','',original.textContent!),desc)
  const ways=document.querySelector('.ways .wrap')
  ways?.prepend(originalCopy)
  original.replaceWith(heading)
  const intro=el('div','a-type')
  const tour=button('a-tour',t[2],open)
  const other=row.querySelector('a.link')
  if(other) originalCopy.append(other)
  row.append(tour)
  const evidence=link(t[24],'/ai-infrastructure-intelligence/#measured')
  evidence.className='a-evidence'
  evidence.hreflang='en'
  intro.append(heading,el('p','',t[23]),row,evidence)
  const visual=el('div','a-orb')
  const canvas=el('canvas','a-silk')
  canvas.setAttribute('aria-hidden','true')
  const logo=wrap.querySelector<HTMLImageElement>('.flat')!
  logo.className='a-sign'
  visual.append(canvas,logo)
  wrap.replaceChildren(intro,visual)
  const stop=orbit(canvas,motion.matches)
  let paused=motion.matches
  const control=button('a-motion','',()=>update(!paused))
  function update(state:boolean) {
    paused=state
    control.textContent=state?'▶':'Ⅱ'
    control.setAttribute('aria-label',state?t[12]:t[11])
    stop(state)
  }
  visual.append(control)
  update(paused)
  motion.addEventListener('change',()=>update(motion.matches))
  if(!paused) gsap.fromTo(intro.children,{opacity:.3,y:18},{opacity:1,y:0,stagger:.09,duration:.6,ease:'power3.out',clearProps:'opacity,transform'})
}
function decisions(){
  const paths=document.querySelector<HTMLElement>('.client-paths')
  if(!paths)return
  paths.querySelectorAll('li a').forEach((a,i)=>{
    a.prepend(el('b','a-num','0'+(i+1)))
    a.append(el('p','',t[25+i]))
  })
  const proof=el('section','a-proof')
  const wrap=el('div','wrap')
  const test=el('div','a-sample')
  test.append(el('small','',t[29]),el('h2','',t[30]),el('p','',t[31]))
  const read=link(t[32],'/ai-infrastructure-intelligence/#measured')
  read.hreflang='en'
  const demo=link(t[28],home+'products/#crm')
  demo.className='link'
  const row=el('div','row')
  row.append(read,demo)
  test.append(row)
  const wave=el('div','a-wave')
  wave.setAttribute('aria-hidden','true')
  for(let n=0;n<42;n++){
    const line=el('i','')
    line.style.height=(10+Math.pow(Math.sin(n*.16),2)*72+Math.sin(n*.77)*9)+'%'
    line.style.animationDelay=(-n*.052)+'s'
    wave.append(line)
  }
  wrap.append(test,wave)
  proof.append(wrap)
  paths.after(proof)
}
function showcase(anchor:HTMLElement) {
  const products=Array.from(document.querySelectorAll<HTMLAnchorElement>('footer .f-sol + nav div a'))
  if(!products.length)return
  const band=el('section','a-band')
  const wrap=el('div','wrap')
  const count=el('span','a-count')
  const active=el('a','a-feature')
  active.setAttribute('aria-live','polite')
  const name=el('b','')
  name.dir='ltr'
  const icon=el('img','')
  icon.alt='';icon.width=56;icon.height=56
  const detail=el('div','a-detail')
  const task=el('p','')
  detail.append(name,task)
  active.append(icon,detail,el('span','',t[22]))
  const group=el('div','a-turn')
  let i=0
  function move(step:number){
    i=(i+products.length+step)%products.length
    const product=products[i]
    count.textContent=String(i+1).padStart(2,'0')+'  —  '+products.length
    name.textContent=product.textContent
    task.textContent=product.dataset.task ?? ""
    active.href=product.getAttribute('href')!
    const key=product.pathname.split('/').pop()!.replace('.html','')
    icon.src='/brand/'+key+'-mark.svg'
    if(step) reveal(active)
  }
  for (const step of [-1,1]){
    const b=button('',step===1?'→':'←',()=>move(step))
    b.setAttribute('aria-label',t[step===1?20:21]);group.append(b)
  }
  move(0)
  wrap.append(count,active,group);band.append(wrap)
  anchor.after(band)
}
export function startAstra(){
  if(!document.querySelector('main'))return
  const open=guide()
  tools(open)
  const hero=document.querySelector<HTMLElement>('.hero[data-form=logo]')
  if(hero){homeScene(hero,open);showcase(hero);decisions()}
  else {
    const top=document.querySelector('.hero .row,.ix-hero .row')
    top?.append(button('a-tour',t[2],open))
  }
  const progress=el('div','a-progress')
  progress.setAttribute('aria-hidden','true')
  document.querySelector('header')?.append(progress)
  const update=()=>{progress.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/Math.max(1,root.scrollHeight-innerHeight)))+')'}
  addEventListener('scroll',update,{passive:true});update()
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      observer.unobserve(entry.target)
      reveal(entry.target as HTMLElement)
    }
  },{rootMargin:'0px 0px -5%'})
  document.querySelectorAll('.services>div,.subject li,.chapter h2,.steps li,.ways li,.client-paths li,.f-p li,.ix-cards li').forEach(n=>observer.observe(n))
}
