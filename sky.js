// A perspective sky, a curved night-side terrain and two independently moving light sources.
function skyRenderer(canvas){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false})
  if(!gl)return
  const program=gl.createProgram()
  function attach(type,src){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,src)
    gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  attach(gl.VERTEX_SHADER,'attribute vec2 p; varying vec2 uv; void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}')
  attach(gl.FRAGMENT_SHADER,`
    precision highp float;
    varying vec2 uv;
    uniform sampler2D tex;
    uniform vec4 cam;
    uniform vec4 modes;
    uniform vec2 aim;
    float noise(vec2 p){return texture2D(tex,p/256.).r;}
    float cloud(vec2 p){
      mat2 m=mat2(1.66,-1.27,1.27,1.66);
      float f=0.,a=.52;
      for(int i=0;i<6;i++){f+=noise(p)*a;p=m*p;a*=.52;}
      return f;
    }
    void main(){
      float t=cam.x,aspect=cam.y,zoom=cam.z,scroll=cam.w;
      vec2 p=(uv-.5)*vec2(aspect,1.)/(1.+zoom*.75+scroll*.26);
      vec2 st=p+aim*.024;
      float x=p.x/max(1.,aspect);
      float y=p.y+.276+.55*x*x-scroll*.18-aim.y*.012;
      float n=cloud(vec2(st.x*2.8-t*.026,st.y*4.+.8*st.x));
      float neb=cloud(5.*st+vec2(n,t*.018));
      float veil=pow(max(.0,n*neb),1.8)*smoothstep(.08,.57,abs(x));
      vec3 base=vec3(.009,.014,.052)+vec3(.032,.06,.13)*n;
      base+=modes.x*mix(vec3(.023,.074,.14),vec3(.025,.26,.50),smoothstep(.1,.53,abs(x)));
      base+=modes.z*vec3(.10,.018,.05);
      vec3 blue=modes.x*vec3(.08,.48,.94)+modes.y*vec3(.11,.23,.79)+modes.z*mix(vec3(1.,.44,.39),vec3(.62,.08,.32),modes.w);
      vec3 violet=modes.x*vec3(.43,.3,.93)+modes.y*vec3(.13,.27,.99)+modes.z*mix(vec3(.38,.24,.88),vec3(1.,.34,.07),modes.w);
      vec3 hue=mix(blue,violet,smoothstep(-.38,.38,x+.3*n-.15));
      vec3 col=base+hue*(veil*1.8+.05);
      col+=modes.x*vec3(.31,.48,.67)*smoothstep(.39,.86,neb+.1*n)*smoothstep(.14,.48,abs(x));
      float curtain=st.y+.14+.09*sin(st.x*5.+.58*t)+.16*noise(vec2(st.x*4.+t*.07,.5));
      col+=modes.y*vec3(.08,.4,.48)*exp(-abs(curtain)*5.)*smoothstep(.1,.44,abs(x))*(.16+.82*noise(vec2(st.x*180.+t,st.y*.6)));
      // A small satellite lit from below.
      vec2 moon=st-vec2(.324*aspect+.025*sin(.07*t),mix(.335,.21,smoothstep(.72,1.4,aspect))+.026*cos(t*.09));
      float rad=min(.079,aspect*.068);
      float mr=length(moon)/rad;
      if(mr<1.){
        vec3 normal=vec3(moon/rad,sqrt(1.-mr*mr));
        float l=max(0.,dot(normal,normalize(vec3(-.54,-.52,-.81))));
        col=base*.58+(hue+vec3(.23,.36,.51))*l*(.55+cloud(normal.xy*9.))+.23*hue*pow(mr,16.);
      }else col+=hue*.12*exp(1.-mr);
      float sunX=(modes.z*.265+modes.x*.12)*min(1.,aspect)*(2.*modes.w-1.)+aim.x*.055;
      float d=length(vec2((x-sunX)*1.03,y));
      vec3 dawn=mix(vec3(.54,.8,1.),vec3(1.,.58,.28),modes.z);
      float beam=exp(-abs(y)*55.);
      if(y<0.){
        float h=sqrt(-y);
        vec2 land=vec2(st.x*(4.+h*5.)+t*.034,h*11.);
        float terrain=cloud(land*2.+n*.32);
        float cities=smoothstep(.57,.78,terrain)*pow(noise(land*27.),4.);
        col=vec3(.009,.017,.06)+blue*(terrain*terrain*1.45+.05)*exp(y*13.);
        col+=cities*vec3(2.,1.1,.46)*smoothstep(-.24,-.01,y);
        col+=hue*.27*beam;
      }else{
        col+=hue*(.93*exp(-y*10.)+.58*beam)*(.62+n);
        col+=dawn*.55*exp(-y*140.);
      }
      col+=(1.-.87*modes.y)*dawn*(.94*exp(-d*30.)+.22*exp(-d*8.)+.4*beam);
      col+=vec3(.89,.95,1.)*(.8*exp(-abs(y)*460.)+(1.-modes.y)*2.*exp(-d*83.));
      gl_FragColor=vec4(col*(1.-.54*scroll),1.);
    }`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
  const attr=gl.getAttribLocation(program,'p')
  gl.enableVertexAttribArray(attr)
  gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  const tex=new Uint8Array(65536)
  let seed=123
  for(let i=0;i<tex.length;i++){seed=seed*16807%2147483647;tex[i]=seed%256}
  gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,256,256,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,tex)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  const uniform=name=>gl.getUniformLocation(program,name)
  const cam=uniform('cam'),modes=uniform('modes'),aim=uniform('aim')
  return (w,h,t,zoom,scroll,x,y,weights,quality)=>{
    const ratio=Math.min(1.35,Math.sqrt(quality/(w*h)))
    const a=Math.round(w*ratio),b=Math.round(h*ratio)
    if(canvas.width!==a||canvas.height!==b){
      canvas.width=a;canvas.height=b;gl.viewport(0,0,a,b)
    }
    gl.uniform4f(cam,t,w/h,zoom,scroll)
    gl.uniform2f(aim,x,y)
    gl.uniform4fv(modes,weights)
    gl.drawArrays(gl.TRIANGLES,0,3)
  }
}

function startCinema(){
  const hero=$('.hero'), sky=$('#space'), dust=$('#dust'), sig=$('#signature')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const pause=$('#motion'), replay=$('#replay')
  const ctx=dust.getContext('2d'), pen=sig.getContext('2d')
  const path=new Path2D([...all('.brand #mark path')].map(e=>e.getAttribute('d')).join(' '))
  let render
  try{render=skyRenderer(sky)}catch(e){console.warn(e)}
  function fallback(){render=null;sky.hidden=true}
  if(!render)fallback()
  sky.addEventListener('webglcontextlost',fallback)
  const stars=[],logo=[]
  const random=Math.random
  for(let i=0;i<2400;i++){
    let x,y
    do{x=random()*64;y=random()*64}while(!ctx.isPointInPath(path,x,y))
    logo.push([(x-32)/64,(y-32)/64,random()*6.28,random(),random()])
    if(i<1050)stars.push([random(),random(),random(),random()])
  }
  let w,h,sw,sh,dpr,frame,time=0,last=0,opening=0,started=0,paused=false
  let lastSky=-1,quality=1350000,slow=0,weights=[1,0,0]
  let x=0,y=0,dx=0,dy=0,pointer=0,ripple=2,rx=0,ry=0
  const clamp=n=>Math.min(1,Math.max(0,n))
  const ease=n=>clamp(n)**2*(3-2*clamp(n))
  const tint=['#78ddff','#aca0ff','#f3f6ff','#7499ff']
  const intro=$('.intro')
  all('h1 span').forEach((el,i)=>el.style.setProperty('--i',i))
  function size(){
    dpr=Math.min(1.75,devicePixelRatio)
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
  const cards=[...all('#projects>.row,article,.exercise,.bio>*,.certs>*,#contact>div')]
  const progress=$('#progress')
  function layout(){
    const vh=innerHeight,off=paused||reduced.matches
    progress.style.transform='scaleX('+scrollY/Math.max(1,document.documentElement.scrollHeight-vh)+')'
    intro.style.transform=off?'':'translateY('+Math.min(h,scrollY)*.17+'px)'
    for(const el of cards){
      // Measure the untransformed card so its own reveal cannot move the trigger.
      const parent=el.offsetParent
      if(!parent)continue
      const top=el.offsetTop+(parent===document.body?-scrollY:parent.getBoundingClientRect().top)
      const k=off||el.matches(':focus-within')?0:1-ease((vh-top)/(vh*.34))
      el.style.transform=k?'perspective(1200px) translateY('+k*48+'px) rotateX('+k*11+'deg) scale('+(1-k*.05)+')':''
      el.style.opacity=1-k*.58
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
    if(render&&(lastSky<0||time-lastSky>.032||zoom>0)){
      render(w,h,time,zoom,travel,x,y,weights,quality)
      lastSky=time
    }
    field(zoom,travel)
  }
  function animate(now){
    if(scrollY>h&&now-last<32){frame=requestAnimationFrame(animate);return}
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
