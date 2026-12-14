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
 if(!box||!user)return
 if(s.paper){
  box.textContent='Ảnh và PDF chỉ dùng trong phiên này.'
  if(s.finished&&!s.receipt){
   box.innerHTML='<button class="link">Lưu kết quả không kèm ảnh hoặc PDF</button>'
   box.firstChild.onclick=()=>save('result',s.id,s.name,{...s,receipt:true})
  }
  return
 }
 box.innerHTML='<button class="link">Lưu bài vào tài khoản</button>'
 const button=box.firstChild
 if(active===s)button.textContent='Đồng bộ lại'
 button.onclick=()=>{
  active=s;changed(s,true);button.textContent='Đồng bộ lại'
 }
}
export function bank(data,name){
 const box=$('#saveBank')
 if(!user||!box)return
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
 ui.popup('<h2>Đề của tôi</h2><p id="who"></p><div id="list">Đang tải…</div><button id="logout">Đăng xuất</button>')
 $('#who').textContent=user.email
 $('#logout').onclick=async()=>{
  if(ui.busy()){status('Hãy nộp hoặc rời bài trước.');return}
  try{await queue;await api('logout','POST',{});user=null;ui.close();account();ui.home()}catch(x){status(x.message)}
 }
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
    try{const x=await api('records?id='+encodeURIComponent(r.id));ui.close();ui.restore(x.kind,x.data,x.name)}catch(x){status(x.message)}
   }
   remove.onclick=async()=>{
    if(ui.busy())return status('Hãy nộp hoặc rời bài trước.')
    if(!confirm('Xóa bản đã lưu này khỏi tài khoản?'))return
    try{await api('records?id='+encodeURIComponent(r.id),'DELETE');box.remove()}catch(x){status(x.message)}
   }
   box.append(document.createElement('br'),open,remove);list.append(box)
  }
 }catch(x){list.textContent=x.message}
}
function login(){
 const popup=window.open('/api/login','examlogin','width=520,height=720')
 if(!popup){status('Cho phép cửa sổ đăng nhập để giữ bài.');return}
 const watcher=setInterval(async()=>{
  if(!popup.closed)return
  clearInterval(watcher)
  try{
   const info=await api('session')
   if(!info.user)throw Error('Chưa đăng nhập.')
   user=info.user;account();status('Đã đăng nhập. Chọn lưu để đồng bộ.')
   ui.refresh()
  }catch(x){status(x.message)}
 },800)
}
export async function init(callbacks){
 ui=callbacks;$('#account').textContent='Chế độ khách'
 if(!enabled)return
 try{const info=await api('session');if(info.ready){user=info.user;account();ui.refresh()}}catch{status('Đang dùng chế độ khách')}
}
