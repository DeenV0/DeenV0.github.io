'use strict'
const $=s=>document.querySelector(s)
const version='VI-24/2.1'
const labels=['A','B','tie','neither']
const names=['A','B','Cả hai đúng','Cả hai sai']
const role=new URLSearchParams(location.search).get('role')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function save(name,data){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 a.download=name+'.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
function pair(q,order){
 return '<h3>'+esc(q.prompt)+'</h3><div class="pair">'+order.map((k,i)=>
 '<article class="card"><small>'+(i?'Y':'X')+'</small><p>'+esc(q[k])+'</p></article>').join('')+'</div>'
}
function review(){
 const id=crypto.randomUUID()
 const rows=questions.map(q=>({id:q.id,choice:null,reason:'',order:Math.random()<.5?['A','B']:['B','A']}))
 let pos=0,exported=false
 window.onbeforeunload=e=>{if(!exported&&rows.some(x=>x.choice||x.reason)){e.preventDefault();e.returnValue=true}}
 const valid=x=>x.choice&&x.reason.trim()
 function paint(){
  const row=rows[pos],opts=[...row.order,'tie','neither']
  $('#app').innerHTML=`<small>NGƯỜI CHẤM ${role} / VI–24</small>
  <h2>Câu ${pos+1} / 24</h2><progress max="24" value="0"></progress>
  <p>Đọc độc lập, xét tính đúng, bằng chứng và yêu cầu định dạng. Chọn X hoặc Y nếu chỉ một câu đúng. Không tra khóa đáp án.</p>
  ${pair(questions[pos],row.order)}
  <div class="actions">${opts.map((k,i)=>`<button data-key="${k}" aria-pressed="${row.choice===k}">${['X','Y',...names.slice(2)][i]}</button>`).join('')}</div>
  <label>Lý do bắt buộc · Không ghi thông tin cá nhân<textarea maxlength="1200" rows="2"></textarea></label>
  <div class="actions"><button id="prev" ${pos===0?'disabled':''}>Trước</button>
  <select aria-label="Chọn câu">${rows.map((x,i)=>`<option value="${i}" ${i===pos?'selected':''}>${i+1}</option>`).join('')}</select>
  <button id="next" ${pos===23?'disabled':''}>Tiếp →</button><button id="export" class="btn" disabled></button></div>
  <p class="note">Phiên tạm thời. Tải lại trang sẽ mất tiến độ. Khi hoàn thành, gửi riêng tệp có cả lý do cho người tổng hợp.</p>`
  function update(){
   const n=rows.filter(valid).length
   $('progress').value=n
   $('#export').disabled=n!==24
   $('#export').textContent='Xuất phiếu · '+n+'/24'
   Array.from($('select').options).forEach((o,i)=>o.textContent=(i+1)+(valid(rows[i])?' ✓':''))
  }
  $('textarea').value=row.reason
  $('textarea').oninput=e=>{exported=false;row.reason=e.target.value;update()}
  document.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>{
   exported=false;row.choice=b.dataset.key
   document.querySelectorAll('[data-key]').forEach(x=>x.setAttribute('aria-pressed',x===b))
   update()
  })
  const go=i=>{pos=i;paint();window.scrollTo(0,0)}
  $('#next').onclick=()=>go(pos+1)
  $('#prev').onclick=()=>go(pos-1)
  $('select').onchange=e=>go(Number(e.target.value))
  $('#export').onclick=()=>{if(rows.every(valid)){save('vi24-review-'+role,{version,role,id,rows});exported=true}}
  update()
 }
 paint()
}
async function read(input,expected){
 const file=input.files[0]
 if(!file||file.size>500000)throw Error()
 const data=JSON.parse(await file.text())
 if(data.version!==version||data.role!==expected||typeof data.id!=='string'||!/^[-0-9a-f]{36}$/.test(data.id)||!Array.isArray(data.rows)||data.rows.length!==24)throw Error()
 data.rows.forEach((x,i)=>{
  if(x.id!==questions[i].id||!labels.includes(x.choice)||typeof x.reason!=='string'||!x.reason.trim()||x.reason.length>1200||
     !Array.isArray(x.order)||x.order.length!==2||!['AB','BA'].includes(x.order.join(''))||!x.order.every(k=>k==='A'||k==='B'))throw Error()
 })
 return data
}
function report(a,b){
 const matrix=labels.map(()=>[0,0,0,0])
 const disputed=[],decisions=[]
 questions.forEach((q,i)=>{
  const x=a.rows[i].choice,y=b.rows[i].choice
  matrix[labels.indexOf(x)][labels.indexOf(y)]++
  if(x!==y)disputed.push(i)
  decisions.push({id:q.id,choice:x===y?x:null,reason:''})
 })
 const matches=24-disputed.length
 const chance=matrix.reduce((sum,row,j)=>sum+row.reduce((s,v)=>s+v,0)*matrix.reduce((s,r)=>s+r[j],0),0)
 const kappa=chance===576?null:(24*matches-chance)/(576-chance)
 const summary={version,dataset:'VI Challenge 2.0',n:24,labels,matrix,matches,agreement:matches/24,kappa,disagreements:disputed.length}
 const show=x=>names[labels.indexOf(x)]
 const detail=(x,i)=>'Người '+i+' · X = '+x.order[0]+', Y = '+x.order[1]+' · '+show(x.choice)+'<br>'+esc(x.reason)
 $('#results').innerHTML=`<article class="card"><small>KẾT QUẢ CỤC BỘ · TRƯỚC PHÂN XỬ</small>
 <h2 id="agreement">${matches}/24 · ${(100*matches/24).toFixed(1)}%</h2>
 <p>Cohen κ <b id="kappa">${kappa===null?'không xác định (cả hai chỉ dùng một nhãn)':kappa.toFixed(3)}</b></p>
 <p>Hàng là người 1, cột là người 2. A và B theo thứ tự gốc. T là cả hai đúng, N là cả hai sai.</p>
 <table><tr><th>1 ↓ 2 →</th><th>A</th><th>B</th><th>T</th><th>N</th></tr>
 ${matrix.map((row,i)=>'<tr><th>'+('ABTN'[i])+'</th>'+row.map(n=>'<td>'+n+'</td>').join('')+'</tr>').join('')}</table>
 <button id="public">Tải thống kê ẩn danh</button></article>
 <h2>${disputed.length} câu cần phân xử</h2>
 <p>Người thứ ba xem câu hỏi và hai lập luận, sau đó chọn kết luận và ghi căn cứ. Ở đây X = A, Y = B. Nếu đề mơ hồ, để trống và xem lại trước khi chốt.</p>
 ${disputed.map(i=>`<article class="card" data-i="${i}"><small>CÂU ${i+1}</small>
 ${pair(questions[i],['A','B'])}<p>${detail(a.rows[i],1)}</p><p>${detail(b.rows[i],2)}</p>
 <label>Kết luận<select><option value="">Chưa chốt</option>${labels.map((k,j)=>'<option value="'+k+'">'+names[j]+'</option>').join('')}</select></label>
 <label>Căn cứ<textarea maxlength="1200"></textarea></label></article>`).join('')}
 <button class="btn" id="private" disabled>Tải hồ sơ riêng gồm lý do và nhãn cuối</button>
 <p>Giữ kín hồ sơ riêng. Chỉ chia sẻ bản thống kê sau khi kiểm tra nguồn phiếu. Việc đổi tệp sẽ xóa các quyết định đang nhập.</p>`
 $('#public').onclick=()=>save('vi24-summary',summary)
 function check(){$('#private').disabled=disputed.some(i=>!decisions[i].choice||!decisions[i].reason.trim())}
 document.querySelectorAll('[data-i]').forEach(el=>{
  const row=decisions[el.dataset.i]
  el.querySelector('select').onchange=e=>{row.choice=e.target.value;check()}
  el.querySelector('textarea').oninput=e=>{row.reason=e.target.value;check()}
 })
 check()
 $('#private').onclick=()=>save('vi24-private',{summary,reviews:[a,b],decisions})
}
if(['1','2'].includes(role))review()
else{
 let revision=0
 function clear(){revision++;$('#results').replaceChildren();$('#notice').textContent='';$('#compareBtn').disabled=false}
 for(const el of document.querySelectorAll('input'))el.onchange=clear
 $('#compareBtn').onclick=async()=>{
  clear()
  if(!$('#independent').checked){$('#notice').textContent='Cần xác nhận tính độc lập trước khi đối chiếu.';return}
  const token=revision
  try{
   const [a,b]=await Promise.all([read($('#one'),'1'),read($('#two'),'2')])
   if(token!==revision)return
   if(a.id===b.id)throw Error()
   report(a,b)
   $('#compareBtn').disabled=true
  }catch{if(token===revision)$('#notice').textContent='Kiểm tra hai phiếu khác phiên, đúng vai trò, đủ 24 câu và lý do. Mỗi tệp tối đa 500 KB.'}
 }
}
