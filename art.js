// Pixel landscape. Fixed seed keeps the skyline consistent across reloads.
function landscape(light){
 const c=document.querySelector('#land').getContext('2d')
 let seed=42
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 let paint
 const rect=(x,y,w,h,color)=>{if(paint!==color){paint=color;c.fillStyle=color}c.fillRect(Math.floor(x),Math.floor(y),w,h)}
 const sky=c.createLinearGradient(0,0,0,151)
 const palette=light?['#67bfea','#99dcfd','#b5dfff','#fcd2af','#ffe3a6']:['#091327','#182451','#493e87','#bb6192','#ffac81']
 palette.forEach((col,i)=>sky.addColorStop(i/4,col))
 rect(0,0,600,224,sky)
 for(let i=0;i<290;i++){
  let x=random()*600,y=random()*98
  rect(x,y,1,1,'#fffffa99')
  if(i%23===0){rect(x-1,y,3,1,'#fffad6');rect(x,y-1,1,3,'#fffad6')}
 }
 for(let n=0;n<32;n++){
  let x=random()*620,y=42+random()*88
  for(let j=0;j<10;j++)rect(x+random()*44,y+random()*5,Math.ceil(random()*26),1+Math.floor(random()*2),y>90?'#ffac9e55':'#c691ee28')
 }
 const radius=29
 for(let y=-radius;y<=radius;y++){
  let w=Math.round(Math.sqrt(radius**2-y*y))
  if(y<8||y%5)rect(424-w,100+y,2*w,1,y<0?'#fff3bf':'#ffd58e')
 }
 function pine(x,y,h,col){
  rect(x,y-h,1,h,col)
  for(let k=2;k<h*.93;k++){
   let half=Math.floor((.09+.105*((k% (h/5))/(h/5)))*k+random()*1.6)
   rect(x-half,y-h+k,half*2+1,1,col)
  }
 }
 for(let layer=0;layer<4;layer++){
  let base=[114,126,140,152][layer],col=['#745792','#493f78','#292e59','#141c3a'][layer],height=0
  for(let x=0;x<600;x++){
   height=height*.95+(random()-.5)*3
   let y=base+Math.sin(x*.054+layer*2)*7+Math.sin(x*.146+layer)*2+height-Math.min(110,Math.abs(x-420))*(.29+layer*.04)+layer*4
   y=Math.min(150,Math.round(y))
   rect(x,y,1,155-y,col)
   if(layer>=2&&random()<.5)pine(x,y+3,Math.floor(random()*layer*4+4),col)
  }
 }
 const water=c.createLinearGradient(0,150,0,224)
 water.addColorStop(0,'#c777a1');water.addColorStop(.24,'#665692');water.addColorStop(1,'#10233e')
 rect(0,150,600,74,water)
 for(let i=0;i<1000;i++){
  let y=random()*74,x=random()*600
  rect(x,150+y,Math.ceil(random()*16),1,Math.abs(x-418)<(random()*30+3)&&y<52?'#ffbf99':'#252f633f')
 }
 for(let x=0;x<600;x++){
  const y=x<400?Math.min(225,154+(x-300)*.53+Math.sin(x*.078)*4):Math.min(225,180-(x-470)*.23+Math.sin(x*.08)*5)
  rect(x,y,1,Math.ceil(226-y),'#0a1329')
  if((x<349||x>535)&&random()<.34)pine(x,y+6,Math.floor(13+random()*(.68*Math.abs(x-417))),'#0a1329')
 }
 // A lakeside cabin
 rect(472,149,57,30,'#231a34');rect(506,146,24,28,'#15172b')
 rect(513,126,5,14,'#18162f')
 for(let y=0;y<25;y++){
  rect(490-y,127+y,41+2*y,1,'#11162c')
  rect(490-y,128+y,2*y+1,1,'#38203b')
  rect(490-y,127+y,2,1,'#f59680')
  rect(490+y,127+y,2,1,'#81537a')
 }
 for(let x of [478,484,496,515,521]){rect(x,156,5,10,'#fe9253');rect(x,157,4,7,'#ffe596');rect(x,161,5,1,'#9f4a53')}
 rect(488,143,5,6,'#ffc676')
 for(let i=0;i<60;i++)rect(467+random()*61,174+random()*6,2,1,'#35213d')
 for(let [x,h] of [[455,38],[465,50],[536,68],[551,90],[575,125],[325,79],[351,39]])pine(x,185,h,'#080f22')
 for(let x=0;x<600;x++){
  let y=218-9*Math.cos(x/28)-Math.abs(x-402)*.17
  rect(x,y,1,Math.ceil(225-y),'#080e1b')
  if(random()<.6)rect(x,y-random()*3,1,4,'#080e1b')
 }
 for(let i=0;i<75;i++)rect(300+random()*290,189+random()*34,1,1,'#83ffc777')
}
function icon(canvas,n){
 const c=canvas.getContext('2d')
 let [bg,edge,back,hi]=[['#103036','#51efbe','#128c80','#c2fff2'],['#241e42','#b999ff','#7154bc','#efe3ff'],['#372636','#ffac74','#be6353','#ffe7a8']][n]
 function r(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
 r(0,0,180,78,bg)
 for(let i=0;i<180;i+=8)for(let j=0;j<78;j+=8)r(i,j,1,1,edge+'28')
 for(let [x,y] of [[48,23],[124,52],[134,18],[57,56],[113,12]]){r(x-1,y,3,1,edge);r(x,y-1,1,3,edge)}
 const ink='#0c1221'
 if(!n){
  r(67,17,46,36,ink);r(69,19,42,32,edge);r(72,22,36,25,ink);r(82,53,16,4,back);r(76,57,28,3,edge)
  for(let i=0;i<6;i++){r(78+i,29+i,3,2,hi);r(78+i,39-i,3,2,hi)}r(89,39,10,2,edge)
 }else if(n===1){
  for(let y of [43,31,19]){
   r(71,y,38,13,ink);r(73,y,34,13,back);r(78,y+11,24,3,back);r(73,y,4,11,edge);r(77,y-2,26,6,edge);r(73,y,34,3,edge);r(78,y-2,24,2,hi);r(99,y+6,4,3,hi)
  }
 }else{
  r(66,22,19,31,back);r(69,19,14,4,edge);r(80,25,30,28,back);r(68,29,40,25,hi);r(66,32,44,25,edge);r(66,54,44,3,back)
  for(let i=0;i<11;i++)r(106+i,47+i,5,5,hi)
  for(let i=-11;i<=11;i++){let w=Math.round(Math.sqrt(121-i*i));r(100-w,41+i,2*w+1,1,ink);if(Math.abs(i)<9){let u=Math.round(Math.sqrt(81-i*i));r(100-u,41+i,2*u+1,1,hi)}}
  r(96,40,2,5,back);r(100,37,2,8,back);r(104,42,2,3,back)
 }
}
