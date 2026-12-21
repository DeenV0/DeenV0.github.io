// Compact visual examples of each tool; the adjacent links open the real application.
function icon(canvas,n){
  const c=canvas.getContext('2d')
  const accent=['#61e9da','#b39aff','#ffc085'][n]
  const rect=(x,y,w,h,r,color)=>{
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  const text=(value,x,y,size=19,color='#eef2ff')=>{
    c.fillStyle=color;c.font='600 '+size+'px monospace';c.fillText(value,x,y)
  }
  const bg=c.createRadialGradient(360,280,20,360,280,450)
  bg.addColorStop(0,accent+'70');bg.addColorStop(1,'#090d21')
  rect(0,0,720,312,0,bg)
  for(let x=0;x<720;x+=30)for(let y=0;y<312;y+=30)rect(x,y,2,2,1,'#ffffff40')
  c.save()
  c.translate(360,167);c.rotate(-.055);c.translate(-360,-167)
  rect(94,36,532,292,26,accent+'62')
  rect(96,38,528,294,24,'#0d1226')
  for(let i=0;i<3;i++)rect(125+i*20,65,10,10,5,i? '#59617c':accent)
  text(['EvalLab','DataCheck','TicketLens'][n],212,78,21)
  rect(96,100,528,2,0,'#293044')
  if(n===0){
    for(let i=0;i<2;i++){
      const x=126+i*245
      rect(x,126,222,156,15,i?'#19203a':'#10323d')
      text(i?'B':'A',x+19,166,26,i?'#c3cbe0':accent)
      for(let j=0;j<3;j++)rect(x+18,190+16*j,175-25*j,6,3,'#7786a3')
      for(let j=0;j<7;j++)rect(x+18+j*27,249,21,8,4,j<(i?3:6)?accent:'#4a566e')
    }
  }else if(n===1){
    const data=[['A01','240','✓'],['A02','—','!'],['A03','150','✓']]
    data.forEach((row,i)=>{
      rect(124,121+55*i,470,45,9,i===1?'#423046':'#191f39')
      row.forEach((v,j)=>text(v,148+190*j,151+55*i,22,i===1?'#ffb593':accent))
    })
  }else{
    text('SLA',130,147,21,accent)
    for(let i=0;i<14;i++){
      const h=28+[2,4,3,7,5,2,4,6,4,7,9,5,6,8][i]*13
      rect(132+i*33,274-h,20,h,5,i===10?accent:'#6176d2')
    }
    rect(121,174,465,2,0,accent)
  }
  c.restore()
}
