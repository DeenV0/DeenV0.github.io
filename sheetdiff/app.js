
const $=s=>document.querySelector(s), inputs=[...document.querySelectorAll('[type=file]')]
let vi=(new URLSearchParams(location.search).get('lang')||document.documentElement.lang)==='vi'
const t=(a,b)=>vi?b:a
let sets=[],names=[],errors=[],tokens=[0,0],log=[],page=0,sample=false
function translate(){
 document.documentElement.lang=vi?'vi':'en'
 $('#lang').textContent=vi?'EN':'VI'
 $('#back').href=vi?'/vi/':'/?lang=en'
 for(const el of document.querySelectorAll('[data-vi]')){
  el.dataset.en??=el.textContent
  el.textContent=vi?el.dataset.vi:el.dataset.en
 }
 refresh()
}
function demo(){
 inputs.forEach((el,i)=>{el.value='';tokens[i]++})
 sets=['SKU,Item,Stock,Price\nA01,Mouse,24,150000\nA02,USB,10,95000\nA03,Cable,2,50000\nA04,Hub,6,280000','Item,SKU,Stock,Price\nHub,A04,6,280000\nMouse,A01,19,145000\nUSB,A02,12,95000\nStand,A05,5,120000'].map(fromCSV)
 sample=true;errors=[];names=[];$('#key').replaceChildren();$('#filter').value='';refresh()
}
async function read(i){
 const file=inputs[i].files[0]
 if(!file)return
 if(sample){sets=[];sample=false;$('#key').replaceChildren()}
 const id=++tokens[i]
 sets[i]=null;names[i]=file.name;errors[i]='loading';refresh()
 try{
  if(file.size>5000000||!/[.](csv|tsv|xlsx)$/i.test(file.name))throw Error()
  const buf=await file.arrayBuffer()
  const data=/\.xlsx$/i.test(file.name)?await fromXLSX(buf):fromCSV(new TextDecoder('utf-8',{fatal:true}).decode(buf))
  if(tokens[i]!==id)return
  sets[i]=data;errors[i]=''
 }catch{if(tokens[i]!==id)return;errors[i]='bad'}
 refresh()
}
function refresh(){
 $('#result').hidden=true;selection=null;log=[];page=0
 const key=$('#key'),old=key.value
 key.replaceChildren();key.disabled=true
 const error=$('#error')
 inputs.forEach((el,i)=>el.nextElementSibling.textContent=errors[i]==='bad'?t('Check format, size and headers.','Kiểm tra định dạng, dung lượng và tiêu đề.'):errors[i]?t('Reading…','Đang đọc…'):sets[i]?(sample?t('Sample','Mẫu'):names[i])+' · '+sets[i].rows.length+t(' records',' dòng'):t('Choose a file','Chọn tệp'))
 error.textContent=''
 const [a,b]=sets
 if(!a||!b)return
 if(a.headers.length!==b.headers.length||a.headers.some(h=>!b.headers.includes(h))){
  error.textContent=t('Column names differ. Check both header rows.','Tên cột khác nhau. Hãy kiểm tra hai hàng tiêu đề.');return
 }
 key.disabled=false
 a.headers.forEach(h=>key.add(new Option(h,h)))
 if(a.headers.includes(old))key.value=old
 else key.value=a.headers.find(h=>/^(id|sku|mã|code)$/i.test(h))||a.headers[0]
 const trim=$('#trim').checked
 const norm=v=>trim?v.trim():v
 const maps=[]
 for(const [i,d] of sets.entries()){
  const map=new Map(),col=d.headers.indexOf(key.value)
  for(const [j,row] of d.rows.entries()){
   const k=norm(row[col])
   if(!k||map.has(k)){
    error.textContent=(i?t('After','Bản mới'):t('Before','Bản cũ'))+' · '+t('record ','dòng dữ liệu ')+(j+1)+' · '+(k?t('Duplicate key','Mã trùng'):t('Blank key','Thiếu mã'));return
   }
   map.set(k,row)
  }
  maps.push(map)
 }
 const [before,after]=maps,cols=a.headers.map(h=>b.headers.indexOf(h)),counts=[0,0,0,0]
 for(const [k,row] of before){
  if(!after.has(k)){log.push([2,k,'','','']);counts[1]++;continue}
  const other=after.get(k),start=log.length
  cols.forEach((j,i)=>{if(norm(row[i])!==norm(other[j]))log.push([3,k,a.headers[i],row[i],other[j]])})
  counts[log.length===start?3:2]++
 }
 for(const k of after.keys())if(!before.has(k)){log.push([1,k,'','','']);counts[0]++}
 $('#stats').replaceChildren(...counts.map((n,i)=>{
  const box=document.createElement('div'),value=document.createElement('b')
  value.textContent=n;box.append(value,labels()[i]);return box
 }))
 $('#result').hidden=false;render()
}
const labels=()=>vi?['Thêm','Xóa','Sửa','Giữ nguyên']:['Added','Removed','Edited','Unchanged']
const head=()=>[t('Change','Thay đổi'),$('#key').value,t('Field','Cột'),t('Before','Trước'),t('After','Sau')]
let selection
function filtered(){
 const kind=+$('#filter').value
 if(!kind)return log
 if(selection?.kind!==kind)selection={kind,rows:log.filter(r=>r[0]===kind)}
 return selection.rows
}
const display=([kind,...rest])=>[labels()[kind-1],...rest]
function tr(values,tag){
 const row=document.createElement('tr')
 for(const value of values){const c=document.createElement(tag);c.textContent=value;row.append(c)}
 return row
}
function render(){
 const rows=filtered(),start=page*20
 $('thead').replaceChildren(tr(head(),'th'))
 $('tbody').replaceChildren(...rows.slice(start,start+20).map(r=>tr(display(r),'td')))
 $('#prev').disabled=!page;$('#next').disabled=start+20>=rows.length;$('#csv').disabled=!rows.length
 $('#pager span').textContent=rows.length?(start+1)+'–'+Math.min(start+20,rows.length)+' / '+rows.length:t('No changes','Không có thay đổi')
}
$('#csv').onclick=()=>{
 const url=URL.createObjectURL(new Blob([exportCSV({headers:head(),rows:filtered().map(display)})],{type:'text/csv;charset=utf-8'}))
 const a=document.createElement('a');a.href=url;a.download='sheetdiff.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
inputs.forEach((el,i)=>el.onchange=()=>read(i))
$('#filter').onchange=()=>{page=0;render()}
$('#prev').onclick=()=>{page--;render()}
$('#next').onclick=()=>{page++;render()}
$('#key').onchange=$('#trim').onchange=refresh
$('#sample').onclick=demo
$('#lang').onclick=()=>{vi=!vi;translate()}
demo();translate()
