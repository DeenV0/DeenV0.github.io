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
