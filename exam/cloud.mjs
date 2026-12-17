// GitHub Pages serves guest mode. Same-origin Pages Functions enable the private workspace.
const $=s=>document.querySelector(s)
let ui,user=null,active=null,timer,queue=Promise.resolve(),revision=0
const enabled=location.hostname==='exam.kaivo.info.vn'||location.hostname.endsWith('.pages.dev')
async function api(route,method='GET',body){
 const res=await fetch('/api/'+route,{method,cache:'no-store',headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined})
 if(!res.ok)throw Error(res.status===413?'Đề quá lớn để đồng bộ.':res.status===401?'Hết phiên. Hãy đăng nhập lại.':'Không thể đồng bộ. Hãy thử lại.')
 return res.json()
}
function status(msg){$('#sync').textContent=msg}
export function detach(){clearTimeout(timer);active=null;revision++;status('')}
function save(kind,id,name,data){
 const body={id,kind,name:name.slice(0,140),data:structuredClone(data),owner:user.id}
 const token=++revision
 status('Đang lưu…')
 queue=queue.then(()=>api('records','POST',body)).then(()=>{if(token===revision)status('Đã đồng bộ')}).catch(x=>{if(token===revision)status(x.message)})
 return queue
}
export function changed(s,now=false){
 if(active!==s||!user||s.paper)return
 clearTimeout(timer);status('Đang lưu…')
 const write=()=>save(s.finished?'result':'draft',s.id,s.name,s)
 if(now)write();else timer=setTimeout(write,600)
}
export function attach(s){
 const box=$('#syncBtn')
 if(!box||!user||s.simulated)return
 if(s.paper){
  box.textContent='Ảnh và PDF chỉ dùng trong phiên này.'
  if(s.finished&&!s.receipt){
   box.innerHTML='<button class="link">Lưu kết quả không kèm ảnh hoặc PDF</button>'
   box.firstChild.onclick=()=>save('result',s.id,s.name,{...s,receipt:true})
  }
  return
 }
 box.innerHTML='<button class="link">Lưu bài vào tài khoản</button>'
 if(s.finished)box.firstChild.textContent='Lưu vào lịch sử làm bài'
 const button=box.firstChild
 if(active===s)button.textContent='Đồng bộ lại'
 button.onclick=()=>{
  active=s;changed(s,true);button.textContent='Đồng bộ lại'
 }
}
export function bank(data,name){
 const box=$('#saveBank')
 if(!user||!box||data.simulated)return
 const id=crypto.randomUUID()
 box.innerHTML='<button class="link">Lưu ngân hàng vào tài khoản</button>'
 box.firstChild.onclick=()=>save('bank',id,name,data)
}
function account(){
 $('#account').innerHTML=user?'<button id="library">Đề của tôi</button>':'<button id="signin">Đăng nhập Google</button>'
 if(user)$('#library').onclick=library
 else $('#signin').onclick=login
}
async function library(){
 ui.popup('<h2>Đề của tôi</h2><p id="who"></p><div id="list">Đang tải…</div><div class="actions"><button id="logout">Đăng xuất</button><button class="danger" id="erase">Xóa tài khoản</button></div>')
 $('#who').textContent=user.email
 $('#logout').onclick=async()=>{
  if(ui.busy()){status('Hãy nộp hoặc rời bài trước.');return}
  if(!ui.mayLeave())return
  try{await queue;await api('logout','POST',{});user=null;ui.close();account();ui.home()}catch(x){status(x.message)}
 }
 $('#erase').onclick=eraseAccount
 const list=$('#list')
 try{
  await queue
  const rows=await api('records')
  list.textContent=rows.length?'':'Chưa lưu đề nào.'
  for(const r of rows){
   const box=document.createElement('article')
   box.className='note';box.textContent=({bank:'Ngân hàng',draft:'Đang làm',result:'Đã nộp'})[r.kind]+' · '+r.name+' · '+new Date(r.updated_at).toLocaleString('vi-VN')
   const open=document.createElement('button'),remove=document.createElement('button')
   open.textContent='Mở';remove.textContent='Xóa'
   open.onclick=async()=>{
    if(ui.busy())return status('Hãy nộp hoặc rời bài trước.')
    if(!ui.mayLeave())return
    try{const x=await api('records?id='+encodeURIComponent(r.id));ui.close();ui.restore(x.kind,x.data,x.name)}catch(x){status(x.message)}
   }
   remove.onclick=async()=>{
    if(ui.busy())return status('Hãy nộp hoặc rời bài trước.')
    if(!confirm('Xóa bản đã lưu này khỏi tài khoản?'))return
    try{await api('records?id='+encodeURIComponent(r.id),'DELETE');box.remove();$('#workspace')?.replaceChildren();dashboard()}catch(x){status(x.message)}
   }
   box.append(document.createElement('br'),open,remove);list.append(box)
  }
 }catch(x){list.textContent=x.message}
}
function eraseAccount(){
 if(ui.busy()){alert('Hãy nộp hoặc rời bài trước khi xóa tài khoản.');return}
 const owner=user.id
 ui.popup(`<h2>Xóa tài khoản ExamLab?</h2><p id="identity"></p>
 <p>Toàn bộ ngân hàng, bài làm và kết quả đã lưu sẽ bị xóa vĩnh viễn. Tài khoản Google của bạn vẫn giữ nguyên.</p>
 <p>Để xác nhận, bạn cần đăng nhập trong vòng 10 phút gần nhất.</p>
 <label for="phrase">Nhập <strong>XÓA</strong> để tiếp tục</label>
 <input id="phrase" autocomplete="off">
 <div class="actions"><button id="back">Hủy</button><button id="destroy" class="danger" disabled>Xóa vĩnh viễn</button></div>
 <p id="feedback" role="status"></p><a href="mailto:diendev@kaivo.info.vn">Liên hệ hỗ trợ</a>`)
 $('#identity').textContent=user.email
 const input=$('#phrase'),button=$('#destroy'),feedback=$('#feedback')
 $('#back').onclick=library
 input.oninput=()=>{button.disabled=input.value.trim().normalize()!=='XÓA'}
 button.onclick=async()=>{
  if(button.disabled||owner!==user?.id)return
  input.disabled=button.disabled=true
  feedback.textContent='Đang xử lý…'
  try{
   await queue
   const response=await fetch('/api/account',{method:'DELETE',headers:{'X-Confirm-Account':owner}})
   if(response.status===401){feedback.textContent='Hãy đăng xuất rồi đăng nhập lại để xác nhận.';return}
   if(!response.ok||(await response.json()).ok!==true)throw Error()
   user=null;ui.close();account();ui.home();status('Đã xóa tài khoản ExamLab.')
  }catch{feedback.textContent='Chưa xác nhận được việc xóa. Hãy kiểm tra tài khoản hoặc liên hệ hỗ trợ.'}
 }
}
function login(){
 if(ui.canSignIn())location.assign('/api/login')
}
export async function init(callbacks){
 ui=callbacks;$('#account').textContent='Chế độ khách'
 if(!enabled)return
 const url=new URL(location.href)
 const result=url.searchParams.get('login')
 if(result){
  url.searchParams.delete('login')
  history.replaceState(null,'',url.pathname+url.search+url.hash)
 }
 try{
  let info=await api('session')
  // A new KV session can take a moment to reach the next request.
  if(result==='done'&&!info.user){
   for(const delay of [400,1000,2000]){
    await new Promise(resolve=>setTimeout(resolve,delay))
    info=await api('session')
    if(info.user)break
   }
  }
  if(info.ready){
   user=info.user;account();ui.refresh()
   if(result&&!user)status(result==='cancel'?'Đã hủy đăng nhập.':'Chưa nhận được phiên. Hãy tải lại trang hoặc đăng nhập lại.')
  }
 }catch{status('Đang dùng chế độ khách')}
}

// A saved draft keeps its original id and sync preference when reopened.
export function resume(data){
 if(user&&!data.paper&&!data.simulated)active=data
}
export function offerHistory(data){
 if(!user||data.paper||data.simulated||active===data)return
 const label=document.createElement('label'),check=document.createElement('input')
 check.type='checkbox'
 label.append(check,' Lưu bài làm và kết quả vào lịch sử tài khoản')
 $('#yes').parentElement.before(label)
 $('#yes').addEventListener('click',()=>{if(check.checked)resume(data)},{capture:true,once:true})
}
async function openRecord(r){
 if(ui.busy()||!ui.mayLeave())return
 const owner=user,source=$('#workspace')
 try{
  const x=await api('records?id='+encodeURIComponent(r.id))
  if(owner===user&&source?.isConnected&&!ui.busy())ui.restore(x.kind,x.data,x.name)
 }catch(x){status(x.message)}
}
export async function dashboard(){
 const host=$('#workspace')
 if(!user||!host||host.childElementCount)return
 const owner=user
 host.innerHTML=`<div class="welcome"><div><span class="tag">Góc học tập</span><h1></h1><p id="totals" role="status">Đang tải bài đã lưu…</p></div>
 <button class="primary" id="createExam">Tạo đề mới ＋</button></div>
 <div class="shelf"><div class="row"><div class="categories" role="group" aria-label="Bài đã lưu">
 <button data-kind="result">Lịch sử làm bài</button><button data-kind="draft">Đang làm</button><button data-kind="bank">Ngân hàng</button></div>
 <input type="search" placeholder="Tìm theo tên đề" aria-label="Tìm theo tên đề"></div>
 <div class="entries"></div>
 <nav id="recordsPager" class="row" aria-label="Trang bài đã lưu" hidden>
 <button id="recordsPrev">← Trước</button><small id="recordsInfo" aria-live="polite"></small><button id="recordsNext">Tiếp →</button>
 </nav></div>`
 host.querySelector('h1').textContent='Chào '+(user.email?.split('@')[0]||'bạn')+'!'
 $('#createExam').onclick=()=>$('#materials').scrollIntoView({block:'start'})
 const totals=$('#totals'),search=host.querySelector('input'),entries=host.querySelector('.entries')
 const tabs=[...host.querySelectorAll('[data-kind]')]
 const pageSize=matchMedia('(max-width: 800px)').matches?3:5
 const prev=$('#recordsPrev'),next=$('#recordsNext'),pager=$('#recordsPager')
 let kind='result',rows=[],page=0
 function render(){
  for(const b of tabs)b.setAttribute('aria-pressed',String(b.dataset.kind===kind))
  const matches=rows.filter(r=>r.kind===kind&&r.name.toLowerCase().includes(search.value.trim().toLowerCase()))
  const pages=Math.ceil(matches.length/pageSize)
  page=Math.max(0,Math.min(page,pages-1))
  pager.hidden=pages<=1
  prev.disabled=page===0
  next.disabled=page+1>=pages
  $('#recordsInfo').textContent=pages?'Trang '+(page+1)+' / '+pages:''
  entries.replaceChildren()
  if(!matches.length){
   entries.textContent=search.value.trim()?'Không tìm thấy đề phù hợp.':{
    result:'Chưa có kết quả đã lưu. Khi nộp bài, chọn lưu vào lịch sử để xem lại tại đây.',
    draft:'Chọn “Lưu bài vào tài khoản” khi đang làm để tiếp tục vào lần sau.',
    bank:'Bạn có thể lưu ngân hàng sau khi nhập tài liệu.'
   }[kind]
  }
  for(const r of matches.slice(page*pageSize,(page+1)*pageSize)){
   const line=document.createElement('button')
   line.className='entry'
   line.innerHTML='<span><strong></strong><small></small></span><b></b>'
   line.querySelector('strong').textContent=r.name
   line.querySelector('small').textContent='Cập nhật '+new Date(r.updated_at).toLocaleString('vi-VN',{dateStyle:'short',timeStyle:'short'})
   line.querySelector('b').textContent=({draft:'Tiếp tục',result:'Xem kết quả',bank:'Tạo đề'})[kind]+' →'
   line.onclick=()=>openRecord(r)
   entries.append(line)
  }
 }
 function move(delta){
  page+=delta
  render()
  const shelf=host.querySelector('.shelf')
  if(shelf.getBoundingClientRect().top<0)shelf.scrollIntoView({block:'start'})
 }
 prev.onclick=()=>move(-1)
 next.onclick=()=>move(1)
 for(const b of tabs)b.onclick=()=>{kind=b.dataset.kind;search.value='';page=0;render()}
 search.oninput=()=>{page=0;render()}
 try{
  await queue
  if(!host.isConnected||owner!==user)return
  rows=await api('records')
  if(!host.isConnected||owner!==user)return
  rows.sort((a,b)=>Date.parse(b.updated_at)-Date.parse(a.updated_at))
  const count=k=>rows.filter(r=>r.kind===k).length
  totals.textContent=count('result')+' bài đã nộp · '+count('draft')+' bài đang làm · '+count('bank')+' ngân hàng đã lưu'
  if(!count('result'))kind=count('draft')?'draft':count('bank')?'bank':'result'
  render()
 }catch(x){
  totals.textContent=x.message
  const retry=document.createElement('button')
  retry.textContent='Tải lại'
  retry.onclick=()=>{host.replaceChildren();dashboard()}
  host.querySelector('.shelf').replaceChildren(retry)
 }
}
