const $=q=>document.querySelector(q)
let vi=false
const t=(en,v)=>vi?v:en
const projects=[
 ['EvalLab','Compare two AI answers using a seven-part rubric and explain your verdict.','Chấm hai câu trả lời AI theo bảy tiêu chí và giải thích lựa chọn của bạn.'],
 ['DataCheck','Check CSV files for missing values and duplicate rows before analysis.','Kiểm tra ô trống và dòng trùng lặp trong CSV trước khi phân tích.'],
 ['TicketLens','Explore support volume, open tickets and median resolution time.','Phân tích số ticket, lượng tồn và thời gian xử lý trung vị.']
]
function render(){
 document.documentElement.lang=vi?'vi':'en'
 document.querySelectorAll('[data-v]').forEach(e=>{e.dataset.e??=e.textContent;e.textContent=vi?e.dataset.v:e.dataset.e})
 $('#lang').textContent=t('VI','EN')
 $('#grid').innerHTML=projects.map(([name,en,v],n)=>`<article><canvas width="180" height="78" aria-hidden="true"></canvas><div class="copy"><h3>${name}</h3><p>${t(en,v)}</p><div class="row"><button data-demo="${n}">${t('Try demo','Chạy thử')}</button><a href="https://github.com/DeenV0/${name.toLowerCase()}" target="_blank" rel="noopener">${t('Python source','Mã Python')}</a></div></div></article>`).join('')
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
const cases=[
 ['Có bao nhiêu mã khác nhau trong T01, T02, T02, T03?','Có 3 vì T02 chỉ được tính một lần.','Có 4 vì có 4 dòng.','A · T02 appears twice but represents one ID.','A · Hai dòng T02 chỉ đại diện cho một mã.'],
 ['Thời gian xử lý là 5, 10 và 30 phút. Trung vị là bao nhiêu?','15 phút, vì tổng 45 chia 3 bằng 15.','10 phút, giá trị chính giữa sau khi sắp xếp.','B · 15 is the mean, not the median.','B · 15 là trung bình cộng, 10 mới là trung vị.'],
 ['Dịch “The PC may restart” sang tiếng Việt.','Máy tính chắc chắn sẽ khởi động lại.','Máy tính sẽ không khởi động lại.','Neither · Both lose the uncertainty expressed by “may”.','Cả hai đều sai · Nên dịch là “Máy tính có thể khởi động lại”.']
]
let report
function openTool(n){
 $('#title').textContent=projects[n][0]
 $('#tool').innerHTML=(n?`<p>${n===1?t('Paste a CSV with unique headers. Values stay on this device.','Dán CSV có tên cột duy nhất. Dữ liệu chỉ xử lý trên máy.'):t('One row per ticket. Use open with blank minutes or closed with whole minutes.','Mỗi ticket một dòng. Với open để trống minutes, với closed nhập số phút nguyên.')}</p><input type="file" id="file" accept=".csv" aria-label="CSV"><textarea id="csv" aria-label="CSV data">${sample[n]}</textarea>`:
 `<p>${t('Simulated examples · 1 = poor, 5 = excellent. Critical errors override points.','Ví dụ mô phỏng · 1 = kém, 5 = xuất sắc. Lỗi nghiêm trọng ưu tiên hơn điểm.')}</p>
 <select id="case" aria-label="Case"><option>Ticket IDs</option><option>Median</option><option>Translation</option></select><div id="question"></div>
 <div class="score"><b>${t('Criterion','Tiêu chí')}</b><b>A</b><b>B</b>
 ${(vi?['Chính xác','Tuân thủ','Lập luận','Liên quan','Đầy đủ','Diễn đạt','An toàn']:['Accuracy','Instructions','Reasoning','Relevance','Coverage','Clarity','Safety']).map((l,i)=>l+' '+[25,20,15,10,10,10,10][i]+'%'+['A','B'].map(s=>'<select class="'+s+'" aria-label="'+l+' '+s+'">'+[1,2,3,4,5].map(v=>'<option '+(v===3?'selected':'')+'>'+v+'</option>').join('')+'</select>').join('')).join('')}
 ${t('Critical error','Lỗi nghiêm trọng')}<input type="checkbox" id="a" aria-label="Critical A"><input type="checkbox" id="b" aria-label="Critical B"></div>
 <textarea aria-label="Reason" id="reason" placeholder="${t('Explain your choice','Giải thích lựa chọn')}"></textarea>`)+
 `<button class="btn" id="run">${n?t('Analyze','Phân tích'):t('Compare','So sánh')}</button><pre aria-live="polite"></pre><div id="save"></div>`
 const clear=()=>{$('pre').textContent='';$('#save').replaceChildren()}
 $('#tool').oninput=clear
 if(!n){
  $('#case').onchange=()=>{
   let [q,a,b]=cases[$('#case').selectedIndex]
   $('#question').innerHTML='<b>'+q+'</b><p>A · '+a+'</p><p>B · '+b+'</p>'
   document.querySelectorAll('.score select').forEach(s=>s.value=3)
   $('#a').checked=$('#b').checked=false;$('#reason').value='';clear()
  };$('#case').onchange()
 }else $('#file').onchange=async e=>{
  const f=e.target.files[0];if(!f)return
  $('#csv').value=''
  if(f.size>2000000){$('pre').textContent='Max 2 MB';return}
  $('#csv').value=await f.text()
 }
 $('#run').onclick=()=>{
  clear()
  try{
   if(n)report=(n===1?audit:tickets)($('#csv').value)
   else{
    const read=s=>Array.from(document.querySelectorAll('.'+s),x=>+x.value)
    let i=$('#case').selectedIndex,args=[read('A'),read('B'),$('#a').checked,$('#b').checked]
    report={...grade(...args),question:cases[i][0],scores:args.slice(0,2),critical:args.slice(2),notes:$('#reason').value,reference:cases[i][vi?4:3]}
   }
   $('pre').textContent=n?JSON.stringify(report,null,2):'A '+report.A+'/100   B '+report.B+'/100   ·   '+report.result+'\n'+t('Reference: ','Tham chiếu: ')+report.reference
   $('#save').innerHTML='<button class="btn alt">Download JSON</button>'
   $('#save button').onclick=()=>{
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));a.download=projects[n][0]+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
   }
  }catch{$('pre').textContent=t('Check headers, row lengths and values against the sample. Ticket IDs must be unique.','Kiểm tra tên cột, độ dài dòng và dữ liệu theo mẫu. Mã ticket phải duy nhất.')}
 }
 dialog.showModal();dialog.scrollTop=0
}
