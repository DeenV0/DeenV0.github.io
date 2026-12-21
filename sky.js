function startCinema(){
  const hero=$('.hero'), sky=$('#space'), dust=$('#dust'), sig=$('#signature')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const pause=$('#motion'), replay=$('#replay')
  const ctx=dust.getContext('2d'), pen=sig.getContext('2d')
  const path=new Path2D([...all('.brand #mark path')].map(e=>e.getAttribute('d')).join(' '))
  // Keep shader compilation and texture uploads off the input thread.
  // Retain only the latest queued frame on slow graphics hardware.
  let worker,render,queued,busy=true
  function fallback(){
    worker?.terminate()
    render=null
    sky.hidden=true
  }
  try{
    worker=new Worker('/sky-worker.js')
    worker.onerror=fallback
    worker.onmessage=({data})=>{
      if(!data)return fallback()
      busy=false
      if(queued&&render)render(...queued)
    }
    const canvas=sky.transferControlToOffscreen()
    worker.postMessage({canvas},[canvas])
    render=(...args)=>{
      if(busy){queued=args;return}
      queued=null
      busy=true
      worker.postMessage(args)
    }
  }catch{fallback()}
  const stars=[],logo=[]
  const random=Math.random
  const small=innerWidth<760
  for(let i=0;i<(small?720:2100);i++){
    let x,y
    do{x=random()*64;y=random()*64}while(!ctx.isPointInPath(path,x,y))
    logo.push([(x-32)/64,(y-32)/64,random()*6.28,random(),random()])
    if(i<(small?240:890))stars.push([random(),random(),random(),random()])
  }
  let w,h,sw,sh,dpr,frame,time=0,last=0,opening=0,started=0,paused=false
  let lastSky=-1,quality=small?320000:1350000,slow=0,weights=[1,0,0]
  let x=0,y=0,dx=0,dy=0,pointer=0,ripple=2,rx=0,ry=0
  const clamp=n=>Math.min(1,Math.max(0,n))
  const ease=n=>clamp(n)**2*(3-2*clamp(n))
  const tint=['#78ddff','#aca0ff','#f3f6ff','#7499ff']
  const intro=$('.intro')
  all('h1 span').forEach((el,i)=>el.style.setProperty('--i',i))
  function size(){
    dpr=Math.min(small?1.2:1.75,devicePixelRatio)
    w=dust.clientWidth;h=dust.clientHeight
    sw=sig.clientWidth;sh=sig.clientHeight
    for(const el of [dust,sig]){
      el.width=el.clientWidth*dpr;el.height=el.clientHeight*dpr
      el.getContext('2d').setTransform(dpr,0,0,dpr,0,0)
    }
    lastSky=-1
  }
  function mark(c,cx,cy,scale,scatter,warp){
    c.save()
    c.translate(cx,cy)
    c.globalCompositeOperation='lighter'
    for(let i=0;i<logo.length;i++){
      const [u,v,a,r,z]=logo[i]
      const f=ease(scatter*(1+r*.5))
      const k=1+warp*(4+z*7)
      const angle=a+f*2.4
      const px=(u+Math.sin(angle)*f*(.2+r*1.9))*scale*k
      const py=(v+Math.cos(angle)*f*(.2+r*1.9))*scale*k
      c.fillStyle=tint[i%4]
      c.globalAlpha=(.65+.33*Math.sin(time*2+a))*(1-warp)
      const sz=(1+r*1.55)*(1+warp*5)
      c.fillRect(px,py,sz,sz)
    }
    c.restore()
  }
  function field(zoom,travel){
    ctx.clearRect(0,0,w,h)
    const ratio=w/h
    const horizon=.775-travel*.2
    const mx=w*.824+h*(.025*Math.sin(.07*time)-x*.024)
    const my=h*(.165+.125*ease((ratio-.72)/.68)-.026*Math.cos(time*.09)+y*.024)
    for(let i=0;i<stars.length;i++){
      const [u,v,z,a]=stars[i]
      const k=1+zoom*(1.4+z)+travel*z*.8
      let px=w*.5+((u-.5)*w+x*z*30+14*Math.sin(time*.07+z*7))*k
      let py=h*.45+((v-.45)*h+y*z*19)*k
      const edge=horizon+.55*((px/w-.5)*Math.min(1,w/h))**2
      if((py>edge*h&&travel<.4)||py<0||px<0||px>w)continue
      if((px-mx)**2+(py-my)**2<Math.min(.079*h,.068*w)**2)continue
      const vx=px-rx,vy=py-ry
      const dist=Math.hypot(vx,vy)
      const force=pointer*clamp(1-dist/140)**2+Math.max(0,1-ripple)*clamp(1-Math.abs(dist-ripple*320)/45)
      px+=vx/(dist+1)*force*46;py+=vy/(dist+1)*force*46
      const sz=.4+z*z*1.7
      ctx.globalAlpha=(1-weights[0]*.73)*(1-travel*.58)*clamp((.35+.28*Math.sin(time*(.45+a)+a*70)+.3*z)*(.16+.84*clamp(Math.abs(px/w-.5)*2.8))+force)
      ctx.fillStyle=tint[i%4]
      ctx.fillRect(px,py,sz,sz)
      if(z>.985){
        ctx.fillRect(px-3,py+.7,8,.65);ctx.fillRect(px+.7,py-4,.65,10)
      }
      if(zoom>.015){
        ctx.strokeStyle=tint[i%4];ctx.beginPath();ctx.moveTo(px,py)
        ctx.lineTo(px+(px-w*.5)*zoom*.24,py+(py-h*.45)*zoom*.24);ctx.stroke()
      }
    }
    if(opening>0){
      const warp=ease((opening-1.15)/.86)
      mark(ctx,w*.5,h*.39,Math.min(w*.49,h*.38),1-ease(opening/.68),warp)
    }
    const meteor=(time%6)/1.4
    if(meteor<1){
      const mx=w*(.93-.68*meteor),my=h*(.04+.35*meteor)
      const g=ctx.createLinearGradient(mx,my,mx+w*.14,my-h*.072)
      g.addColorStop(0,'#cffbff');g.addColorStop(1,'#849fff00')
      ctx.strokeStyle=g;ctx.globalAlpha=Math.sin(meteor*Math.PI);ctx.beginPath()
      ctx.moveTo(mx,my);ctx.lineTo(mx+w*.14,my-h*.072);ctx.stroke()
    }
  }
  function labels(){
    pause.setAttribute('aria-label',paused?t('Play animation','Bật chuyển động'):t('Pause animation','Tạm dừng chuyển động'))
    const title=opening?t('Skip intro','Bỏ qua mở đầu'):t('Replay intro','Phát lại mở đầu')
    replay.title=title;replay.setAttribute('aria-label',title)
    replay.querySelector('path').setAttribute('d',opening?'M6 5l10 7-10 7zM19 5v14':'M3 11a9 9 0 1 1 2 7M3 4v7h7')
  }
  function begin(on){
    started=performance.now()
    opening=on ? .001 : 0
    hero.classList.toggle('opening',on)
    labels()
  }
  // Approximate the local solar elevation in Ho Chi Minh City (10.82 N, 106.63 E).
  function updateSky(){
    const now=new Date(Date.now()+7*3600000)
    const hour=now.getUTCHours()+now.getUTCMinutes()/60
    const day=(now-Date.UTC(now.getUTCFullYear(),0,0))/86400000
    const rad=Math.PI/180,lat=10.82*rad
    const decl=23.44*rad*Math.sin(2*Math.PI*(day-81)/365)
    const b=2*Math.PI*(day-81)/364
    const delta=(9.87*Math.sin(2*b)-7.53*Math.cos(b)-1.5*Math.sin(b))/60
    const angle=(15*(hour+delta-12)+1.63)*rad
    const alt=Math.asin(Math.sin(lat)*Math.sin(decl)+Math.cos(lat)*Math.cos(decl)*Math.cos(angle))/rad
    const dayLight=ease((alt-1)/12), night=1-ease((alt+10)/10)
    weights=[dayLight,night,1-dayLight-night,ease((hour-7)/9)]
    $('#local').textContent=now.toISOString().slice(11,16)
    document.body.dataset.sky=alt>7?'day':alt< -5?'night':angle<0?'dawn':'dusk'
    lastSky=-1
  }
  const cards=[...all('#projects>.row,article,.exercise,section.story,.bio>*,.certs>*,#contact>div')]
  const progress=$('#progress')
  function layout(){
    const vh=innerHeight,off=paused||reduced.matches
    progress.style.transform='scaleX('+scrollY/Math.max(1,document.documentElement.scrollHeight-vh)+')'
    intro.style.transform=off?'':'translateY('+Math.min(h,scrollY)*.17+'px)'
    for(const el of cards){

      const parent=el.offsetParent
      if(!parent)continue
      const top=el.offsetTop+(parent===document.body?-scrollY:parent.getBoundingClientRect().top)
      const k=off||el.matches(':focus-within')?0:1-ease((vh-top)/(vh*.34))
      el.style.transform=k?'perspective(1200px) translateY('+k*48+'px) rotateX('+k*11+'deg) scale('+(1-k*.05)+')':''

    }
    document.body.classList.toggle('deep',scrollY>32)
    document.body.style.setProperty('--fold',hero.getBoundingClientRect().bottom+'px')
    signature()
  }
  function signature(){
    const rect=sig.getBoundingClientRect()
    if(rect.top>innerHeight||rect.bottom<0)return
    pen.clearRect(0,0,sw,sh)
    const f=paused||reduced.matches?0:1-ease((innerHeight-rect.top)/sh)
    mark(pen,sw*.5,sh*.5,Math.min(sw*.87,sh*.94),f,0)
  }
  function paint(){
    const end=document.documentElement.scrollHeight-innerHeight-scrollY
    const travel=paused||reduced.matches?0:clamp(scrollY/h)*ease(end/h)
    const zoom=opening?Math.sin(Math.PI*ease((opening-1.12)/1.1)):0
    if(render&&(lastSky<0||time-lastSky>(small ? .062 : .032)||zoom>0)){
      render(w,h,time,zoom,travel,x,y,weights,quality)
      lastSky=time
    }
    field(zoom,travel)
  }
  function animate(now){
    if((small||scrollY>h)&&now-last<32){frame=requestAnimationFrame(animate);return}
    if(reduced.matches||paused||document.hidden)return sync()
    const dt=Math.min(.15,(now-last)/1000)
    last=now
    if(dt>.037)slow++;else slow=Math.max(0,slow-1)
    if(slow>13&&quality>400000){quality*=.65;slow=0}
    time+=dt;ripple+=dt;pointer*=Math.exp(-dt*2)
    x+=(dx-x)*.08;y+=(dy-y)*.08
    if(opening){opening=Math.max(.001,(now-started)/1000);if(opening>2.9)begin(false)}
    paint()
    frame=requestAnimationFrame(animate)
  }
  function sync(){
    cancelAnimationFrame(frame)
    pause.hidden=replay.hidden=reduced.matches
    if(paused||reduced.matches)begin(false)
    lastSky=-1
    layout();paint()
    if(!paused&&!reduced.matches&&!document.hidden){
      last=performance.now();frame=requestAnimationFrame(animate)
    }
  }
  pause.onclick=()=>{
    paused=!paused
    pause.querySelector('path').setAttribute('d',paused?'M5 3L17 10 5 17z':'M5 4h3v12H5zm7 0h3v12h-3z')
    labels();sync()
  }
  replay.onclick=()=>{
    if(paused)pause.click()
    begin(!opening)
  }
  $('#lang').addEventListener('click',labels)
  function move(e){
    if(reduced.matches||paused)return
    const box=dust.getBoundingClientRect()
    rx=e.clientX-box.left;ry=e.clientY-box.top
    dx=rx/w-.5;dy=ry/h-.5;pointer=1
    if(e.type==='pointerdown')ripple=0
  }
  document.addEventListener('pointermove',move)
  document.addEventListener('pointerdown',move)
  document.addEventListener('pointerleave',()=>{dx=dy=0})
  let pending
  window.addEventListener('scroll',()=>{
    if(scrollY>50&&opening)begin(false)
    if(!pending)pending=requestAnimationFrame(()=>{pending=0;layout()})
  },{passive:true})
  new ResizeObserver(()=>{size();sync()}).observe(dust.parentElement)
  reduced.addEventListener('change',()=>sync())
  document.addEventListener('visibilitychange',()=>{updateSky();sync()})
  updateSky()
  setInterval(()=>{if(!document.hidden){updateSky();if(reduced.matches||paused)paint()}},30000)
  size()
  begin(!reduced.matches&&!scrollY&&!location.hash)
  sync()
}
