function startCinema(){
  let hero=$('.hero'), sky=$('#space'), dust=$('#dust'), sig=$('#signature')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const pause=$('#motion'), replay=$('#replay')
  const small=innerWidth<760
  const outline=[...all('.brand #mark path')].map(e=>e.getAttribute('d')).join(' ')
  // Keep at most one pending frame per layer, even on a slow GPU.
  function layer(url,targets,options,onError){
    let worker,queued,busy=true,draw
    function send(state){
      if(busy){queued=state;return}
      if(draw)return draw(state)
      busy=true
      worker.postMessage(state)
    }
    function ready(){
      busy=false
      if(queued){const state=queued;queued=null;send(state)}
    }
    async function fallback(){
      worker?.terminate()
      busy=true
      const nodes={}
      for(const [key,node] of Object.entries(targets)){
        nodes[key]=node.cloneNode()
        node.replaceWith(nodes[key])
      }
      try{draw=await onError(nodes)}catch{draw=()=>{}}
      ready()
    }
    try{
      worker=new Worker(url,{type:'module'})
      worker.onerror=fallback
      worker.onmessage=({data})=>data?ready():fallback()
      const transfer=[]
      for(const [key,node] of Object.entries(targets)){
        options[key]=node.transferControlToOffscreen()
        transfer.push(options[key])
      }
      worker.postMessage(options,transfer)
    }catch{fallback()}
    return send
  }
  const startSky=()=>layer('/sky-worker.js',{canvas:sky},{},({canvas})=>{
    canvas.hidden=true
    return ()=>{}
  })
  let render
  const particles=layer('/particles.js',{dust,sig},{outline,small},async nodes=>{
    dust=nodes.dust;sig=nodes.sig
    const {createParticles}=await import('/particles.js')
    return createParticles({...nodes,outline,small})
  })
  let w,h,sw,sh,dpr,frame,time=0,last=0,opening=0,started=0,paused=false
  let lastSky=-1,quality=small?320000:1350000,slow=0,weights=[1,0,0]
  let x=0,y=0,dx=0,dy=0,pointer=0,ripple=2,rx=0,ry=0
  const clamp=n=>Math.min(1,Math.max(0,n))
  const ease=n=>clamp(n)**2*(3-2*clamp(n))
  const intro=$('.intro')
  all('h1 span').forEach((el,i)=>el.style.setProperty('--i',i))
  function size(){
    dpr=Math.min(small?1.2:1.75,devicePixelRatio)
    w=dust.clientWidth;h=dust.clientHeight
    sw=sig.clientWidth;sh=sig.clientHeight
    lastSky=-1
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
    const transforms=cards.map(el=>{
      const parent=el.offsetParent
      if(!parent)return
      const top=el.offsetTop+(parent===document.body?-scrollY:parent.getBoundingClientRect().top)
      const k=off||el.matches(':focus-within')?0:1-ease((vh-top)/(vh*.34))
      return k?'perspective(1200px) translateY('+k*48+'px) rotateX('+k*11+'deg) scale('+(1-k*.05)+')':''
    })
    cards.forEach((el,i)=>el.style.transform=transforms[i]||'')
    document.body.classList.toggle('deep',scrollY>32)
    document.body.style.setProperty('--fold',hero.getBoundingClientRect().bottom+'px')
    const rect=sig.getBoundingClientRect()
    signature=rect.top>innerHeight||rect.bottom<0?null:off?0:1-ease((innerHeight-rect.top)/sh)
    if(off)paint()
  }
  let signature=null
  function paint(){
    const end=document.documentElement.scrollHeight-innerHeight-scrollY
    const travel=paused||reduced.matches?0:clamp(scrollY/h)*ease(end/h)
    const zoom=opening?Math.sin(Math.PI*ease((opening-1.12)/1.1)):0
    if(render&&(lastSky<0||time-lastSky>(small ? .062 : .032)||zoom>0)){
      render([w,h,time,zoom,travel,x,y,weights,quality])
      lastSky=time
    }
    particles([w,h,sw,sh,dpr,zoom,travel,signature,time,opening,x,y,weights,pointer,ripple,rx,ry])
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
    if(scrollY||reduced.matches||paused||document.body.classList.contains('deep'))layout()
    if(!reduced.matches&&!paused)paint()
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
  new ResizeObserver(()=>{if(w!==dust.clientWidth||h!==dust.clientHeight||sw!==sig.clientWidth||sh!==sig.clientHeight){size();sync()}}).observe(dust.parentElement)
  reduced.addEventListener('change',()=>sync())
  document.addEventListener('visibilitychange',()=>{updateSky();sync()})
  updateSky()
  setInterval(()=>{if(!document.hidden){updateSky();if(reduced.matches||paused)paint()}},30000)
  size()
  begin(!reduced.matches&&!scrollY&&!location.hash)
  sync()
  // Let the logo appear before competing for GPU resources.
  function start(){
    render=startSky()
    lastSky=-1
    paint()
  }
  if(small&&opening)setTimeout(start,600)
  else start()
}
