const $=q=>document.querySelector(q)
let vi=false
const t=(en,v)=>vi?v:en
const projects=[
 ['EvalLab','Practice on 100 synthetic cases or review your own answers. Track and export your scores.','Luyện với 100 bài mô phỏng hoặc tự nhập hai câu trả lời. Theo dõi và xuất kết quả.'],
 ['DataCheck','Profile CSV, Excel and JSON data, preview cleaning rules and export a quality report.','Phân tích CSV, Excel và JSON, xem trước thay đổi và xuất báo cáo chất lượng.'],
 ['TicketLens','Track SLA compliance, analyze 5,000 synthetic tickets and try ML triage.','Theo dõi SLA, phân tích 5.000 ticket mô phỏng và thử phân loại bằng học máy.']
]
function render(){
 document.documentElement.lang=vi?'vi':'en'
 document.querySelectorAll('[data-v]').forEach(e=>{e.dataset.e??=e.textContent;e.textContent=vi?e.dataset.v:e.dataset.e})
 $('#lang').textContent=t('VI','EN')
 $('#grid').innerHTML=projects.map(([name,en,v],n)=>`<article><canvas width="180" height="78" aria-hidden="true"></canvas><div class="copy"><h3>${name} 2.0</h3><p>${t(en,v)}</p><div class="row"><a class="lab-link" href="./${n===0?'lab':name.toLowerCase()}/index.html?lang=${t('en','vi')}">${t('Open ','Mở ')}${name}</a><a href="https://github.com/DeenV0/${name.toLowerCase()}" target="_blank" rel="noopener">${t('Python source','Mã Python')}</a></div></div></article>`).join('')
 document.querySelectorAll('article canvas').forEach(icon)

}
$('#lang').onclick=()=>{vi=!vi;render()}
$('#theme').onclick=()=>landscape(document.body.classList.toggle('light'))
function mark(){document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash===(location.hash||'#home')))}
window.onhashchange=mark
mark();landscape(false);render()
