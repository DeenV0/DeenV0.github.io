const $=q=>document.querySelector(q)
let vi=false
const t=(en,v)=>vi?v:en
const projects=[
 ['EvalLab','Practice on 100 synthetic cases or review your own answers. Track and export your scores.','Luyện với 100 bài mô phỏng hoặc tự nhập hai câu trả lời. Theo dõi và xuất kết quả.'],
 ['DataCheck','Profile CSV, Excel and JSON data, preview cleaning rules and export a quality report.','Phân tích CSV, Excel và JSON, xem trước thay đổi và xuất báo cáo chất lượng.'],
 ['TicketLens','Explore support volume, open tickets and median resolution time.','Phân tích số ticket, lượng tồn và thời gian xử lý trung vị.']
]
function render(){
 document.documentElement.lang=vi?'vi':'en'
 document.querySelectorAll('[data-v]').forEach(e=>{e.dataset.e??=e.textContent;e.textContent=vi?e.dataset.v:e.dataset.e})
 $('#lang').textContent=t('VI','EN')
 $('#grid').innerHTML=projects.map(([name,en,v],n)=>`<article><canvas width="180" height="78" aria-hidden="true"></canvas><div class="copy"><h3>${name}${n<2?" 2.0":""}</h3><p>${t(en,v)}</p><div class="row">${n<2?'<a class="lab-link" href="./'+(n===0?'lab':'datacheck')+'/index.html?lang='+t('en','vi')+'">'+t('Open ','Mở ')+name+'</a>':'<button data-demo="'+n+'">'+t('Try demo','Chạy thử')+'</button>'}<a href="https://github.com/DeenV0/${name.toLowerCase()}" target="_blank" rel="noopener">${t('Python source','Mã Python')}</a></div></div></article>`).join('')
 document.querySelectorAll('article canvas').forEach(icon)
 document.querySelectorAll('[data-demo]').forEach(b=>b.onclick=()=>openTool(+b.dataset.demo))
}
$('#lang').onclick=()=>{vi=!vi;render()}
$('#theme').onclick=()=>landscape(document.body.classList.toggle('light'))
function mark(){document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash===(location.hash||'#home')))}
window.onhashchange=mark
mark();landscape(false);render()
const dialog=$('dialog')
$('#close').onclick=()=>dialog.close()
const sample=[
 '',
 'id,name,team\n1,Minh,IT\n2,Linh,\n2,Linh,\n3,,Support',
 'id,category,status,minutes\nT1,Network,closed,20\nT2,Windows,open,\nT3,Network,closed,45\nT4,Hardware,closed,10'
]
let report
function openTool(n){
 $('#title').textContent=projects[n][0]
 $('#tool').innerHTML=`<p>${n===1?t('Paste a CSV with unique headers. Values stay on this device.','Dán CSV có tên cột duy nhất. Dữ liệu chỉ xử lý trên máy.'):t('One row per ticket. Use open with blank minutes or closed with whole minutes.','Mỗi ticket một dòng. Với open để trống minutes, với closed nhập số phút nguyên.')}</p><input type="file" id="file" accept=".csv" aria-label="CSV"><textarea id="csv" aria-label="CSV data">${sample[n]}</textarea>`+
 `<button class="btn" id="run">${n?t('Analyze','Phân tích'):t('Compare','So sánh')}</button><pre aria-live="polite"></pre><div id="save"></div>`
 const clear=()=>{$('pre').textContent='';$('#save').replaceChildren()}
 $('#tool').oninput=clear
 $('#file').onchange=async e=>{
  const f=e.target.files[0];if(!f)return
  $('#csv').value=''
  if(f.size>2000000){$('pre').textContent='Max 2 MB';return}
  $('#csv').value=await f.text()
 }
 $('#run').onclick=()=>{
  clear()
  try{
   report=(n===1?audit:tickets)($('#csv').value)
   $('pre').textContent=JSON.stringify(report,null,2)
   $('#save').innerHTML='<button class="btn alt">Download JSON</button>'
   $('#save button').onclick=()=>{
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));a.download=projects[n][0]+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
   }
  }catch{$('pre').textContent=t('Check headers, row lengths and values against the sample. Ticket IDs must be unique.','Kiểm tra tên cột, độ dài dòng và dữ liệu theo mẫu. Mã ticket phải duy nhất.')}
 }
 dialog.showModal();dialog.scrollTop=0
}
