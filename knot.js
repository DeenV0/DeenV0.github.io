// One particle buffer, three positions per particle. The shader interpolates in world space.
function createScene(canvas) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true})
  if(!gl) return
  const program=gl.createProgram()
  function attach(type,source){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  attach(gl.VERTEX_SHADER,`
    attribute vec4 seed;
    attribute vec2 logo;
    uniform vec4 clock,view,pointer;
    uniform vec3 camera;
    uniform float bloom;
    varying vec3 color;
    mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    vec3 shape(float mode,float t){
      float a=seed.x*6.283185, b=seed.y, c=seed.z;
      if(mode<.5){
        if(seed.w<.65){
          float phi=acos(2.*b-1.);
          float q=phi*53.+4.*sin(3.*a+5.*phi+t*.64)+3.*cos(4.*phi-2.*a);
          float r=.678+.023*sin(q)+.036*sin(4.*a+phi*2.+t)+.012*c;
          a+=t*.22;
          vec3 p=r*vec3(cos(a)*sin(phi),cos(phi),sin(a)*sin(phi));
          p.yz=rot(.24*sin(t*.44))*p.yz;
          p.xy=rot(-.38)*p.xy;
          return p;
        }
        float r=.88+.82*b*b+.025*sin(3.*a+4.*b+t);
        a+=t*(.52/r);
        vec3 p=vec3(r*cos(a),.018*(c-.5)+.026*sin(40.*b+3.*a),r*sin(a));
        p.yz=rot(.24+.085*sin(t*.48))*p.yz;
        p.xy=rot(.30+.09*cos(t*.46))*p.xy;
        return p;
      }
      if(mode<1.5){
        float x=2.93*(seed.x-.5);
        b=floor(b*38.)/38.;
        float phase=x*2.9-1.05*t+1.4*b+floor(seed.w*3.)*2.094;
        float r=.49+.17*sin(x*2.+t*.8+3.*b);
        vec3 p=vec3(x,r*cos(phase),r*sin(phase));
        p.y+=.18*sin(2.8*x+t)+.016*c;
        p.xy=rot(.23+.16*sin(t*.4))*p.xy;
        return p;
      }
      vec3 p=vec3(logo,(c-.5)*.16+.04*sin(logo.x*6.-t*2.));
      p.xz=rot(.28*sin(t*.94))*p.xz;
      p.yz=rot(.18*cos(t*.72))*p.yz;
      return p;
    }
    void main(){
      float t=clock.x, u=smoothstep(.0,.76,clock.w-.23*seed.y);
      float fly=sin(3.14159*u);
      vec3 p=mix(shape(clock.y,t),shape(clock.z,t),u);
      float energy=.77*fly+camera.z+view.w;
      p+=energy*vec3(cos(seed.z*80.),sin(seed.x*50.),sin(seed.y*65.))*(.3+seed.w*1.25);
      p.xy=rot(energy*(.6+seed.x))*p.xy;
      p.xz=rot(camera.x)*p.xz;
      p.yz=rot(camera.y)*p.yz;
      float scale=4./(4.-p.z);
      float d=length(p.xy);
      float sphere=clock.z==0.?u:0.;
      if(clock.y==0.)sphere+=1.-u;
      float back=1.-sphere*(1.-smoothstep(.61,.69,d))*step(p.z,0.);
      float fade=1.-smoothstep(1.23,1.72,d);
      float k=smoothstep(-1.1,1.1,p.x-.55*p.y+.18*sin(t));
      vec3 tint=mix(vec3(.035,.68,1.),vec3(.19,.21,1.),smoothstep(0.,.57,k));
      tint=mix(tint,vec3(.94,.16,.93),smoothstep(.46,1.,k));
      float sparkle=pow(seed.z,15.)*(1.4+sin(t*3.+80.*seed.x));
      float shine=pow(max(0.,cos(42.*seed.y+seed.x*12.-t*2.)),6.);
      float rim=sphere*exp(-abs(d-.675)*19.);
      float band=sphere*step(.65,seed.w);
      float power=(.28+sparkle+.4*shine+rim+band*.45)*fade*back;
      float kv=mix(step(1.9,clock.y),step(1.9,clock.z),u);
      float pulse=pow(max(0.,cos(4.*p.x-2.*p.y-2.2*t)),12.);
      power*=(1.-kv*.42)*(1.+pulse*.85);
      float orbit=mod(seed.x*6.283185-t*.81,3.14159);
      power+=fade*band*back*exp(-orbit*7.)*2.2;
      color=(tint+.24*(rim+shine+sparkle))*power;
      float size=(1.15+1.55*seed.z+sparkle*1.1)*view.z;
      if(bloom>0.){size*=7.;color*=.024;}
      vec2 projected=p.xy*scale*view.xy;
      vec2 diff=projected-pointer.xy;
      float r=length(diff);
      float push=pointer.z*exp(-r*r*55.);
      float wave=exp(-pow(abs(r-pointer.w)*15.,2.))*max(0.,1.-pointer.w);
      projected+=diff/(r+.01)*(.08*push+.047*wave);
      color*=1.+push*1.5+wave*2.;
      gl_Position=vec4(projected,0.,1.);
      gl_PointSize=clamp(size*scale,1.,36.);
    }`)
  attach(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying vec3 color;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      float a=max(0.,1.-dot(p,p));
      gl_FragColor=vec4(color*a*a,min(1.,max(color.r,max(color.g,color.b))*a*a));
    }`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const count=canvas.clientWidth<650?30000:62000
  const points=new Float32Array(count*6)
  const path=new Path2D(document.querySelector('.brand path').getAttribute('d'))
  const ctx=document.createElement('canvas').getContext('2d')
  let state=1147
  const rand=()=> (state=state*16807%2147483647)/2147483647
  for(let i=0;i<count;i++){
    let x,y
    do{x=rand()*60;y=rand()*36}while(!ctx.isPointInPath(path,x,y))
    points.set([rand(),rand(),rand(),rand(),(x-30)/32,(18-y)/32],6*i)
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW)
  for(const [name,size,offset] of [['seed',4,0],['logo',2,16]]){
    const id=gl.getAttribLocation(program,name)
    gl.enableVertexAttribArray(id)
    gl.vertexAttribPointer(id,size,gl.FLOAT,false,24,offset)
  }
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE,gl.ONE)
  gl.clearColor(0,0,0,0)
  const loc=name=>gl.getUniformLocation(program,name)
  const clock=loc('clock'),view=loc('view'),camera=loc('camera'),bloom=loc('bloom')
  const pointer=loc('pointer')
  return (t,from,to,mix,x,y,scroll,intro,mouse=[0,0,0,2])=>{
    const w=Math.min(1230,Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio)))
    if(canvas.width!==w){
      canvas.width=canvas.height=w
      gl.viewport(0,0,w,w)
    }
    gl.clear(gl.COLOR_BUFFER_BIT)
    const scale=.546+scroll*.14
    gl.uniform4f(view,scale,scale,w/950,intro)
    gl.uniform4f(clock,t,from,to,mix)
    gl.uniform4fv(pointer,mouse)
    gl.uniform3f(camera,x,y+scroll*.65,scroll*.65)
    gl.uniform1f(bloom,1)
    gl.drawArrays(gl.POINTS,0,Math.floor(count/3))
    gl.uniform1f(bloom,0)
    gl.drawArrays(gl.POINTS,0,count)
  }
}

function startKnot(){
  const canvas=$('#knot'), button=$('#motion'), hero=$('.hero'), picker=$('.scenes')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let draw
  try{draw=createScene(canvas)}catch(error){console.warn(error)}
  function fallback(){
    canvas.parentElement.classList.add('still')
    button.hidden=picker.hidden=true
  }
  if(!draw)return fallback()
  let frame,last=0,time=0,since=0,from=0,to=0,mix=1,x=0,y=0,dx=0,dy=0,scroll=0
  let paused=false,visible=true,lost=false
  const mouse=[0,0,0,2]
  const controls=[...picker.querySelectorAll('button')]
  function choose(index){
    if(index===to){since=0;return}
    from=mix<.5?from:to
    to=index
    mix=paused||reduced.matches?1:0
    since=0
    controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
    paint()
  }
  controls.forEach((b,i)=>b.onclick=()=>choose(i))
  function paint(){
    if(lost)return
    if(reduced.matches)draw(0,to,to,1,0,0,0,0)
    else draw(time,from,to,mix,x,y,scroll,Math.pow(Math.max(0,1-time/2),3),mouse)
  }
  function tick(now){
    if(now-last>=15){
      const dt=Math.min(.15,(now-last)/1000)
      last=now
      time+=dt
      since+=dt
      mouse[3]=Math.min(2,mouse[3]+dt*1.15)
      mouse[2]*=Math.exp(-dt*1.8)
      mix=Math.min(1,mix+dt/1.8)
      if(since>7.4)choose((to+1)%3)
      const ease=1-Math.exp(-dt*6)
      x+=(dx-x)*ease
      y+=(dy-y)*ease
      scroll+=(Math.min(1,Math.max(0,(scrollY-Math.max(0,hero.offsetHeight+hero.offsetTop-innerHeight))/innerHeight))-scroll)*ease
      paint()
    }
    frame=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(frame)
    button.hidden=reduced.matches||lost
    hero.classList.toggle('paused',paused||reduced.matches||lost)
    if(reduced.matches){mix=1;time=Math.max(time,2);paint()}
    else if(visible&&!paused&&!document.hidden&&!lost)frame=requestAnimationFrame(tick)
  }
  button.onclick=()=>{
    paused=!paused
    if(paused){time=Math.max(time,2);mix=1;paint()}
    button.querySelector('path').setAttribute('d',paused?'M5 3L17 10 5 17z':'M5 4h3v12H5zm7 0h3v12h-3z')
    label()
    sync()
  }
  function label(){
    button.setAttribute('aria-label',paused?t('Play animation','Bật chuyển động'):t('Pause animation','Tạm dừng chuyển động'))
  }
  picker.hidden=false
  label()
  $('#lang').addEventListener('click',label)
  function interact(event){
    if(paused||reduced.matches||event.target.closest('a,button'))return
    const box=canvas.getBoundingClientRect()
    mouse[0]=(event.clientX-box.left)*2/box.width-1
    mouse[1]=1-(event.clientY-box.top)*2/box.height
    mouse[2]=1
    if(event.type==='pointerdown')mouse[3]=0
    dx=Math.max(-.85,Math.min(.85,(event.clientX-box.left)/box.width-.5))
    dy=((event.clientY-box.top)/box.height-.5)*.78
    hero.style.setProperty('--px',event.clientX+'px')
    hero.style.setProperty('--py',event.clientY-hero.getBoundingClientRect().top+'px')
  }
  hero.addEventListener('pointermove',interact)
  hero.addEventListener('pointerdown',interact)
  hero.addEventListener('pointerleave',()=>{dx=dy=0})
  reduced.addEventListener('change',sync)
  document.addEventListener('visibilitychange',sync)
  window.addEventListener('resize',()=>{if(paused||reduced.matches)paint()})
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(hero)
  canvas.addEventListener('webglcontextlost',()=>{lost=true;sync();fallback()})
  paint()
  sync()
}
