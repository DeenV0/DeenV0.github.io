// A tubular trefoil. Two angles parameterise the centre line and the cross-section.
function knotRenderer(canvas) {
  const gl = canvas.getContext('webgl', {antialias:true, alpha:true})
  if (!gl) return null
  const program = gl.createProgram()
  function attach(type,source) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  attach(gl.VERTEX_SHADER,`
    attribute vec2 angles;
    uniform vec3 tilt;
    varying vec3 N, P;
    varying float ring;
    mat2 rotation(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    void main(){
      float t=angles.x, s=angles.y;
      vec3 pos=vec3(sin(t)+2.*sin(2.*t),cos(t)-2.*cos(2.*t),-1.14*sin(3.*t));
      vec3 T=normalize(vec3(cos(t)+4.*cos(2.*t),-sin(t)+4.*sin(2.*t),-3.42*cos(3.*t)));
      vec3 B=normalize(cross(T,vec3(0,0,1)));
      float a=s+2.*t;
      vec3 n=cos(a)*B+sin(a)*cross(T,B);
      pos+=n*(.66+.065*cos(3.*s));
      n=normalize(n+.23*sin(3.*s)*(-sin(a)*B+cos(a)*cross(T,B)));
      n.yz=rotation(tilt.x)*n.yz; pos.yz=rotation(tilt.x)*pos.yz;
      n.xz=rotation(tilt.y)*n.xz; pos.xz=rotation(tilt.y)*pos.xz;
      n.xy=rotation(tilt.z)*n.xy; pos.xy=rotation(tilt.z)*pos.xy;
      P=pos; N=n; ring=s;
      gl_Position=vec4(pos.xy/4.32,-pos.z*.19,1.);
    }`)
  attach(gl.FRAGMENT_SHADER,`
    precision highp float;
    varying vec3 N,P;
    varying float ring;
    float band(float x,float width){return exp(-x*x/(width*width));}
    void main(){
      vec3 n=normalize(N);
      vec3 r=reflect(vec3(0,0,-1),n);
      float k=clamp(.45+.12*P.x-.09*P.y+.16*r.x,0.,1.);
      vec3 blue=mix(vec3(.008,.42,1.),vec3(.16,.055,1.),smoothstep(.05,.54,k));
      vec3 tint=mix(blue,vec3(.77,.14,1.),smoothstep(.48,.99,k));
      float v=dot(r,normalize(vec3(.45,.85,-.24)));
      float w=dot(r,normalize(vec3(.95,-.45,.2)));
      float rim=1.-abs(n.z);
      float glow=band(v-.6,.28)+.73*band(w+.7,.32)+.95*band(v+.85,.12);
      float spec=band(v-.65,.055)+.47*band(w+.77,.08)+.8*band(v+.84,.025);
      float thread=pow(.5+.5*cos(116.*ring),8.);
      vec3 color=vec3(.018,.025,.083)+tint*(.13+glow+.65*pow(rim,2.));
      color+=mix(tint,vec3(.86,.96,1.),.67)*(spec+.86*pow(rim,5.));
      color+=thread*tint*(.22+glow*.22);
      color*=smoothstep(-2.5,1.,P.z)*.64+.48;
      gl_FragColor=vec4(color,1.);
    }`)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const steps=320, sides=96, vertices=[], indices=[]
  for(let i=0;i<=steps;i++) for(let j=0;j<=sides;j++){
    vertices.push(2*Math.PI*i/steps,2*Math.PI*j/sides)
    if(i<steps && j<sides) {
      const a=i*(sides+1)+j, b=a+sides+1
      indices.push(a,b,a+1,b,b+1,a+1)
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
  const attr=gl.getAttribLocation(program,'angles'), tilt=gl.getUniformLocation(program,'tilt')
  gl.enableVertexAttribArray(attr)
  gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0)
  gl.enable(gl.DEPTH_TEST)
  return (t,x,y)=>{
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniform3f(tilt,.25+.22*Math.sin(t)+y, .16*Math.sin(t*.7)+x, .36+.15*Math.cos(t*.65))
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
  }
}

function startKnot(){
  const canvas=$('#knot'), button=$('#motion'), hero=$('.hero')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let draw
  try { draw=knotRenderer(canvas) } catch(error) { console.warn(error) }
  if(!draw){
    canvas.parentElement.classList.add('still')
    return
  }
  let paused=false, visible=true, frame, last=0, time=0, x=0,y=0,dx=0,dy=0
  function tick(now){
    if(now-last>=32){
      time+=Math.min(65,now-last)*.00055
      last=now
      x+=(dx-x)*.12
      y+=(dy-y)*.12
      draw(time,x,y)
    }
    frame=requestAnimationFrame(tick)
  }
  function syncMotion(){
    cancelAnimationFrame(frame)
    button.hidden=reduced.matches
    if(reduced.matches) draw(0,0,0)
    else if(visible && !paused && !document.hidden) frame=requestAnimationFrame(tick)
  }
  button.onclick=()=>{
    paused=!paused
    button.querySelector('path').setAttribute('d',paused?'M5 3L17 10 5 17z':'M5 4h3v12H5zm7 0h3v12h-3z')
    motionLabel()
    syncMotion()
  }
  function motionLabel(){
    button.setAttribute('aria-label',paused?t('Play animation','Bật chuyển động'):t('Pause animation','Tạm dừng chuyển động'))
  }
  motionLabel()
  $('#lang').addEventListener('click',motionLabel)
  hero.addEventListener('pointermove',event=>{
    if(paused || reduced.matches || event.pointerType!=='mouse') return
    const box=canvas.getBoundingClientRect()
    dx=(event.clientX-box.left)/box.width-.5
    dy=(event.clientY-box.top)/box.height-.5
    canvas.parentElement.style.setProperty('--x',(50+dx*30)+'%')
    canvas.parentElement.style.setProperty('--y',(50+dy*30)+'%')
    dx*=.38
    dy*=.38
  })
  hero.addEventListener('pointerleave',()=>{dx=dy=0})
  reduced.addEventListener('change',syncMotion)
  document.addEventListener('visibilitychange',syncMotion)
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting; syncMotion()}).observe(canvas)
  }
  canvas.addEventListener('webglcontextlost',()=>{
    paused=true
    cancelAnimationFrame(frame)
    button.hidden=true
    canvas.parentElement.classList.add('still')
  })
  draw(0,0,0)
  syncMotion()
}
