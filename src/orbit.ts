// A torus of filaments projected through a tilted camera. Draw each filament
// in depth order, keeping the speed independent of frame rate.
export function orbit(canvas: HTMLCanvasElement, paused: boolean) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  const {cos, sin, PI} = Math
  const tau = PI * 2
  let frame = 0, last = 0, time = 0, visible = true, tilt = 0, target = 0
  const palette = ['#497aff','#27caff','#adfaff','#688bff','#705dff','#a991ff','#c3ecff','#58baff','#506bff','#0268ff']
  let seed = 23
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const stars = Array.from({length:380}, () => [rand(), rand(), rand()])
  function draw(c: CanvasRenderingContext2D) {
    const w = canvas.width
    c.setTransform(w/1000,0,0,w/1000,0,0)
    c.clearRect(0,0,1000,1000)
    c.globalCompositeOperation = 'source-over'
    for (const [x,y,k] of stars) {
      c.fillStyle = 'rgba(180,224,255,'+(.12+k*.6)+')'
      c.fillRect(x*1000,y*1000,k*2.7,k*2.7)
    }
    // A fan of graded light behind the filaments uses the same animation clock.
    c.save()
    c.translate(815 + 45*sin(time*.22),-40)
    c.rotate(.44+tilt*.06)
    c.globalCompositeOperation='lighter'
    for(let i=0;i<8;i++){
      c.rotate(.036)
      const shaft=c.createLinearGradient(0,0,0,920)
      shaft.addColorStop(0,'rgba(60,139,255,0)')
      shaft.addColorStop(.36,'rgba(76,166,255,'+(.024+i%3*.012)+')')
      shaft.addColorStop(1,'rgba(45,85,255,0)')
      c.fillStyle=shaft
      c.beginPath();c.moveTo(0,0);c.lineTo(-135-i*5,920);c.lineTo(130,920);c.fill()
    }
    c.restore()
    c.translate(500,498)
    c.rotate(-.56+tilt*.16)
    const light = c.createRadialGradient(0,0,60,0,0,495)
    light.addColorStop(0,'rgba(0,18,88,.06)')
    light.addColorStop(.55,'rgba(10,58,238,.29)')
    light.addColorStop(1,'rgba(30,24,100,0)')
    c.fillStyle = light
    c.fillRect(-550,-550,1100,1100)
    for (const r of [426,470]) {
      c.beginPath(); c.arc(0,0,r,0,tau); c.lineWidth=1
      c.strokeStyle='rgba(155,208,255,.19)'; c.stroke()
    }
    const turn=time*.28
    const strands = w < 900 ? 104 : 164
    const path = (u:number, v:number) => {
      const roll = v+2*u+turn
      const radius = 285 + 102*cos(roll) + 34*sin(3*u+turn)
      const x=radius*cos(u), y=radius*sin(u), z=109*sin(roll)+68*sin(2*u-turn)
      const angle=.58+tilt*.28+.14*sin(turn)
      const depth=y*sin(angle)+z*cos(angle)
      const s=1500/(1500-depth)
      return [x*s,(y*cos(angle)-z*sin(angle))*s,depth]
    }
    c.globalCompositeOperation='lighter'
    for (let i=0;i<strands;i++){
      const u=i*tau/strands
      const color=palette[Math.floor((u/tau)*9)]
      const [,,z]=path(u,0)
      c.strokeStyle=color
      c.globalAlpha=.26+(z+330)/1500
      c.lineWidth=i%9 ? 1.3 : 2.7
      c.beginPath()
      for(let j=0;j<=80;j++){
        const v=j*tau/80
        const [x,y]=path(u+.26*sin(v+turn+u*2),v)
        if(j===0)c.moveTo(x,y);else c.lineTo(x,y)
      }
      c.stroke()
    }
    c.globalAlpha=1
    for (let i=0;i<9;i++){
      const u=i*tau/9+turn*.6, r=i%2 ? 426:470
      const x=cos(u)*r,y=sin(u)*r, k=i%3 ? 3:7
      const g=c.createRadialGradient(x,y,0,x,y,k*5)
      g.addColorStop(0,'white'); g.addColorStop(.18,palette[i]);g.addColorStop(1,'transparent')
      c.fillStyle=g;c.fillRect(x-5*k,y-5*k,10*k,10*k)
      c.fillStyle='white'; c.beginPath();c.arc(x,y,k*.67,0,tau);c.fill()
    }
  }
  function loop(now:number){
    frame=0
    if(!visible || paused || document.hidden || !ctx)return
    if(now-last>=16){
      time+=Math.min(80,now-last)/1000; last=now
      tilt+=(target-tilt)*.12;draw(ctx)
    }
    frame=requestAnimationFrame(loop)
  }
  function sync(){
    cancelAnimationFrame(frame)
    if(!paused && visible && !document.hidden)frame=requestAnimationFrame(loop)
  }
  canvas.width=canvas.height=innerWidth<700?740:1090
  draw(ctx)
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(canvas)
  document.addEventListener('visibilitychange',sync)
  canvas.addEventListener('pointermove', e=> {target=e.offsetX/canvas.clientWidth*2-1})
  canvas.addEventListener('pointerleave',()=>{target=0})
  return (stop:boolean)=>{paused=stop;sync()}
}
