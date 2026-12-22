// Render both particle layers away from input and layout when supported.
export function createParticles({dust,sig,outline,small}){
  const path=new Path2D(outline)
  const ctx=dust.getContext('2d'),pen=sig.getContext('2d')
  const stars=[],logo=[]
  const random=Math.random
  for(let i=0;i<(small?720:2100);i++){
    let x,y
    do{x=random()*64;y=random()*64}while(!ctx.isPointInPath(path,x,y))
    logo.push([(x-32)/64,(y-32)/64,random()*6.28,random(),random()])
    if(i<(small?240:890))stars.push([random(),random(),random(),random()])
  }
  const clamp=n=>Math.min(1,Math.max(0,n))
  const ease=n=>clamp(n)**2*(3-2*clamp(n))
  const tint=['#78ddff','#aca0ff','#f3f6ff','#7499ff']
  let w,h,sw,sh,dpr,time,opening,x,y,weights,pointer,ripple,rx,ry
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
  return state=>{
    const [width,height,sx,sy,ratio,zoom,travel,signature]=state
    if(width!==w||height!==h||ratio!==dpr){
      w=width;h=height;dpr=ratio
      dust.width=w*dpr;dust.height=h*dpr
      ctx.setTransform(dpr,0,0,dpr,0,0)
    }
    ;[time,opening,x,y,weights,pointer,ripple,rx,ry]=state.slice(8)
    field(zoom,travel)
    if(signature!=null){
      if(sw!==sx||sh!==sy||sig.width!==Math.floor(sx*dpr)){
        sw=sx;sh=sy
        sig.width=sw*dpr;sig.height=sh*dpr
        pen.setTransform(dpr,0,0,dpr,0,0)
      }
      pen.clearRect(0,0,sw,sh)
      mark(pen,sw*.5,sh*.5,Math.min(sw*.87,sh*.94),signature,0)
    }
  }
}
if(typeof document==='undefined'){
  let draw
  self.onmessage=({data})=>{
    if(data.dust)draw=createParticles(data)
    else draw(data)
    self.postMessage(true)
  }
}
