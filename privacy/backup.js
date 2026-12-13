'use strict'
const $=s=>document.querySelector(s)
const params=new URLSearchParams(location.search)
let vi=(params.get('lang')||document.documentElement.lang)==='vi'
const t=(en,v)=>vi?v:en
const keys={shift:'shiftpay-v1',lab:'eval-lab:2.0'}
const app=$('#app'),statusLine=$('#status'),password=$('#pass')
if(['lab','shift','prefs'].includes(params.get('app')))app.value=params.get('app')
const encoder=new TextEncoder()
const magic=encoder.encode('KVB1')
const maxSize=32*1024*1024
async function derive(secret,salt){
 const material=await crypto.subtle.importKey('raw',encoder.encode(secret),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function encrypt(name,raw,secret){
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
 const content=encoder.encode(raw)
 if(content.length+48>maxSize)throw Error()
 const body=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(name)},await derive(secret,salt),content)
 return new Blob([magic,salt,iv,body],{type:'application/octet-stream'})
}
async function decrypt(name,file,secret){
 if(file.size>maxSize||file.size<49)throw Error()
 const bytes=new Uint8Array(await file.arrayBuffer())
 if(!magic.every((n,i)=>bytes[i]===n))throw Error()
 const result=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.subarray(20,32),additionalData:encoder.encode(name)},await derive(secret,bytes.subarray(4,20)),bytes.subarray(32))
 const raw=new TextDecoder('utf-8',{fatal:true}).decode(result)
 LocalData[name](JSON.parse(raw))
 return raw
}
const summary=(name,raw)=>{
 if(raw===null)return t('No saved data','Chưa có dữ liệu')
 const d=LocalData[name](JSON.parse(raw))
 return name==='shift'?d.rows.length+t(' shifts',' ca')+' · '+Object.keys(d.months).length+t(' monthly settings',' tháng đã đặt lương'):
 d.custom.length+t(' custom pairs',' cặp tự nhập')+' · '+Object.values(d.reviews).filter(r=>r.updated).length+t(' reviews and drafts',' đánh giá và bản nháp')
}
const prefs=['kai.theme','kai.lang']
function refresh(){
 document.documentElement.lang=vi?'vi':'en'
 for(const e of document.querySelectorAll('[data-en]')){
  e.dataset.vi??=e.textContent
  e.textContent=t(e.dataset.en,e.dataset.vi)
 }
 $('#back').href=vi?'/vi/':'/?lang=en'
 $('#lang').textContent=vi?'EN':'VI'
 const name=app.value
 $('#secure').hidden=name==='prefs'
 $('#backup').disabled=true
 try{
  if(name==='prefs')$('#info').textContent=prefs.filter(k=>localStorage.getItem(k)!==null).length+t(' preferences',' tùy chọn')
  else{
   const raw=localStorage.getItem(keys[name])
   $('#info').textContent=summary(name,raw)
   $('#backup').disabled=raw===null
  }
 }catch{$('#info').textContent=t('Unable to read stored data. Check browser permissions.','Không đọc được dữ liệu. Hãy kiểm tra quyền lưu trên trình duyệt.')}
}
function reset(){password.value='';statusLine.textContent='';refresh()}
app.onchange=reset
$('#lang').onclick=()=>{vi=!vi;statusLine.textContent='';refresh()}
$('#restore').onclick=()=>$('#file').click()
$('#file').onchange=e=>{
 const f=e.target.files[0];e.target.value=''
 if(f)processBackup(f)
}
$('#backup').onclick=()=>processBackup(null)
async function processBackup(file){
 const secret=password.value,name=app.value,key=keys[name]
 if(secret.trim().length<12){statusLine.textContent=t('Enter at least 12 characters.','Nhập ít nhất 12 ký tự.');return}
 const controls=document.querySelectorAll('input,select,button')
 controls.forEach(el=>el.disabled=true)
 statusLine.textContent=t('Processing locally…','Đang xử lý trên thiết bị…')
 try{
  const old=localStorage.getItem(key)
  if(file){
   const raw=await decrypt(name,file,secret)
   const question=[app.selectedOptions[0].textContent,summary(name,raw),t('Replace all local records for this app?','Thay thế toàn bộ dữ liệu của ứng dụng này?')].join('\n')
   if(!confirm(question)){statusLine.textContent=t('Cancelled.','Đã hủy.');return}
   if(old!==localStorage.getItem(key))throw Error()
   localStorage.setItem(key,raw)
   statusLine.textContent=t('Restored. Reopen your app.','Đã khôi phục. Hãy mở lại ứng dụng.')
  }else{
   LocalData[name](JSON.parse(old))
   const blob=await encrypt(name,old,secret)
   const a=document.createElement('a');a.href=URL.createObjectURL(blob)
   a.download=name+'-'+new Date().toISOString().slice(0,10)+'.kvb'
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
   statusLine.textContent=t('Download started. Verify the file before clearing your browser.','Đã yêu cầu tải xuống. Kiểm tra tệp trước khi xóa dữ liệu.')
  }
 }catch{statusLine.textContent=t('No data replaced. Check the app, password, file and available storage.','Chưa thay dữ liệu. Kiểm tra ứng dụng, mật khẩu, tệp và dung lượng trống.')}
 finally{password.value='';controls.forEach(el=>el.disabled=false);refresh()}
}
$('#erase').onclick=()=>{
 const name=app.value,title=app.selectedOptions[0].textContent
 if(!confirm(title+'\n'+t('Permanently delete the selected data in this browser? Save a backup first.','Xóa vĩnh viễn dữ liệu đã chọn trong trình duyệt này? Hãy sao lưu trước.')))return
 try{
  for(const k of name==='prefs'?prefs:[keys[name]])localStorage.removeItem(k)
  reset();statusLine.textContent=t('Deleted locally.','Đã xóa trên trình duyệt này.')
 }catch{statusLine.textContent=t('Cannot delete. Check permissions.','Không xóa được. Kiểm tra quyền truy cập.')}
}
refresh()
