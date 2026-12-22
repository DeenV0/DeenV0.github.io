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

let draw
self.onmessage=({data})=>{
  if(data.canvas){
    data.canvas.addEventListener('webglcontextlost',()=>self.postMessage(false))
    draw=skyRenderer(data.canvas)
  }else if(draw)draw(...data)
  self.postMessage(!!draw)
}
