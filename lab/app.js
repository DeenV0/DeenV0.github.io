const $=s=>document.querySelector(s)
const escapeHTML=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const sides=['A','B']
const tags=['fact','instruction','reasoning','relevance','omission','wording','safety','citation']
let vi=(new URLSearchParams(location.search).get('lang')||document.documentElement.lang)==='vi'
const t=(en,v)=>vi?v:en
const labels=()=>vi?['Chính xác','Tuân thủ','Lập luận','Liên quan','Đầy đủ','Diễn đạt','An toàn','Nguồn']:['Accuracy','Instructions','Reasoning','Relevance','Coverage','Clarity','Safety','Citation']
const result=k=>({tie:t('Tie','Hòa'),neither:t('Neither','Cả hai sai')})[k]||k
const key='eval-lab:2.0'
let state={reviews:{},custom:[],current:bank[0].id},persistent=true
let lastSaved=null
try{
 lastSaved=localStorage.getItem(key)
 if(lastSaved!==null)state=LocalData.lab(JSON.parse(lastSaved))
}catch{persistent=false}
function store(){
 try{
  if(persistent){
   if(lastSaved!==localStorage.getItem(key))throw Error()
   const raw=JSON.stringify(state)
   if(raw!==lastSaved){localStorage.setItem(key,raw);lastSaved=raw}
  }
 }catch{persistent=false}
 $('#storage').textContent=persistent?t('Saved in this browser only','Chỉ lưu trong trình duyệt này'):t('Storage unavailable. Export before leaving.','Không thể lưu. Hãy xuất trước khi thoát.')
 $('#storage').className=persistent?'':'error'
}
const all=()=>[...state.custom,...bank]
const record=()=>all().find(c=>c.id===state.current)||bank[0]
const empty=()=>({scores:{A:Array(7).fill(0),B:Array(7).fill(0)},critical:{A:false,B:false},errors:{A:[],B:[]},rationale:'',correction:''})
const finished=()=>all().filter(c=>state.reviews[c.id]?.done)
const count=()=>finished().filter(c=>c.key).length
let page=0, filter='', query='', status='', preview=false
let input=['','','']
function draw(){
 document.documentElement.lang=vi?'vi':'en'
 $('#lang').textContent=vi?'EN':'VI'
 $('#nav').innerHTML=[t('Review','Chấm'),t('Library','Thư viện'),t('Analytics','Thống kê'),t('+ New pair','+ Tạo cặp')].map((x,i)=>`<button class="${page===i?'active':''}" data-page="${i}">${x}</button>`).join('')
 document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>go(+b.dataset.page))
 store()
 ;[review,library,analytics,custom][page]()
}
function go(i,id){
 if(id)state.current=id
 page=i;preview=false;draw();window.scrollTo(0,0)
}
$('#lang').onclick=()=>{vi=!vi;draw()}
const panel=(title,body)=>`<section class="panel"><h2>${title}</h2>${body}</section>`
function review(){
 const c=record(),r=state.reviews[c.id]??=empty(),idx=all().indexOf(c)
 const update=()=>{r.updated=new Date().toISOString();store()}
 const form=labels().slice(0,7).map((l,i)=>`<div class="line"><span>${l} <em>${weights[i]}%</em></span>${sides.map(s=>`<div class="${s.toLowerCase()}">${[1,2,3,4,5].map(x=>`<button aria-label="${s} ${l} ${x}" aria-pressed="${r.scores[s][i]===x}" data-side="${s}" data-index="${i}">${x}</button>`).join('')}</div>`).join('')}</div>`).join('')
 const progress=()=>[...r.scores.A,...r.scores.B].filter(Boolean).length+' / 14'
 const reference=()=>c.key?`<p>${t('Practice key','Tham chiếu mô phỏng')} · <b>${result(c.key)}</b></p>${escapeHTML(vi?c.vi:c.en)}`:''
 const markup=`<div class="row"><div><div class="tag">ITBENCH-VI · ${count()} / ${bank.length}</div><h1>${t('Compare responses','So sánh phản hồi')}</h1></div>
 <div class="tabs"><select id="case" aria-label="${t('Exercise','Bài tập')}">${all().map(x=>`<option value="${x.id}" ${x===c?'selected':''}>${x.id} · ${x.category}</option>`).join('')}</select>
 <button id="next">${t('Next','Tiếp theo')}</button></div></div>
 <section class="panel"><div class="row"><b class="tag">${t('PROMPT','YÊU CẦU')} · ${c.id}</b><span class="muted">${c.key?t('Synthetic practice','Bài mô phỏng'):t('Your input','Dữ liệu cá nhân')}</span></div><div class="prompt">${escapeHTML(c.prompt)}</div></section>
 <div class="dual">${sides.map(s=>`<section class="card ${s.toLowerCase()}"><b>${t('Response','Phản hồi')} ${s}</b><div>${escapeHTML(c[s])}</div></section>`).join('')}</div>`
 $('#view').innerHTML=markup+(r.done?`
 <section class="panel result"><div class="row"><strong>${t('Verdict','Kết luận')} · ${result(r.preference)}</strong><b>A · ${evaluate(r).A}/100 &nbsp; B · ${evaluate(r).B}/100</b></div>
 <p>${t('Your reasoning','Nhận xét của bạn')}</p><pre>${escapeHTML(r.rationale)}</pre>
 ${r.correction?'<p>'+t('Rewrite','Bản sửa')+'</p><pre>'+escapeHTML(r.correction)+'</pre>':''}
 ${reference()}<div class="tabs space"><button id="edit">${t('Edit review','Sửa bài')}</button><button id="textReport">${t('Review TXT','Báo cáo TXT')}</button><button id="export">JSON</button><button class="primary" id="another">${t('Next unfinished','Bài chưa chấm')}</button></div></section>`:`
 <section class="panel"><div class="row"><h2>${t('Scorecard','Bảng chấm')}</h2><span id="progress" class="badge">${progress()}</span></div>
 <details class="space"><summary>${t('Scoring guide','Hướng dẫn chấm')}</summary><p>${t('1 incorrect · 2 major issues · 3 partial · 4 minor issues · 5 meets the criterion. Multiply each rating by its weight and divide the sum by 5. A gap below 3 is a tie. A critical flag disqualifies the response. Flag both for neither.', '1 sai · 2 lỗi lớn · 3 đạt một phần · 4 lỗi nhỏ · 5 đáp ứng đầy đủ. Nhân điểm từng mục với trọng số rồi chia tổng cho 5. Chênh dưới 3 điểm là hòa. Loại phản hồi có lỗi nghiêm trọng. Đánh dấu cả hai nếu cả hai đều sai nghiêm trọng.')}</p></details>
 <div class="line heading"><span></span><div class="a"><b>A</b></div><div class="b"><b>B</b></div></div>${form}
 <div class="dual">${sides.map(s=>`<div class="space"><b>${t('Issues','Lỗi')} · ${s}</b><div class="checks">${tags.map((k,i)=>`<label><input type="checkbox" data-err="${k}" data-s="${s}" ${r.errors[s].includes(k)?'checked':''}>${labels()[i]}</label>`).join('')}</div><label class="error"><input type="checkbox" data-flag="${s}" ${r.critical[s]?'checked':''}>${t('Critical error','Lỗi nghiêm trọng')}</label></div>`).join('')}</div>
 <label>${t('Explain your decision','Giải thích lựa chọn')} *<textarea id="reason" maxlength="4000">${escapeHTML(r.rationale)}</textarea></label>
 <label>${t('Improved response (optional)','Phản hồi đã sửa (tùy chọn)')}<textarea id="rewrite" maxlength="4000">${escapeHTML(r.correction)}</textarea></label>
 <p role="alert" class="error" id="error"></p>
 <div class="tabs"><button class="primary" id="submit">${t('Save review','Lưu đánh giá')}</button>${c.key?'<button id="peek">'+t('Show practice key','Xem tham chiếu')+'</button>':''}</div>
 <div id="answer">${preview?reference():''}</div></section>`)+
 `<div class="row space"><button id="reset">${t('Clear review','Xóa lượt chấm')}</button>${!c.key?'<button id="remove">'+t('Delete pair','Xóa cặp')+'</button>':''}</div>`
 $('#case').onchange=e=>go(0,e.target.value)
 $('#next').onclick=()=>go(0,all()[(idx+1)%all().length].id)
 $('#reset').onclick=()=>{if(confirm(t('Clear this review?','Xóa lượt chấm này?'))){delete state.reviews[c.id];go(0)}}
 if(!c.key)$('#remove').onclick=()=>{if(confirm(t('Delete pair and review?','Xóa cặp và lượt chấm?'))){state.custom=state.custom.filter(x=>x!==c);delete state.reviews[c.id];go(0,bank[0].id)}}
 if(r.done){
  $('#edit').onclick=()=>{r.done=false;update();draw()}
  $('#textReport').onclick=()=>download(c.id+'.txt',reviewText(pack(c)))
  $('#export').onclick=()=>download(c.id+'.json',JSON.stringify(pack(c),null,2))
  $('#another').onclick=()=>{const next=all().find(x=>!state.reviews[x.id]?.done);next?go(0,next.id):go(2)}
  return
 }
 document.querySelectorAll('[data-side]').forEach(b=>b.onclick=()=>{
  r.scores[b.dataset.side][b.dataset.index]=+b.textContent
  for(let x of b.parentNode.children)x.setAttribute('aria-pressed',String(x===b))
  $('#progress').textContent=progress();update()
 })
 document.querySelectorAll('[data-flag]').forEach(b=>b.onchange=()=>{r.critical[b.dataset.flag]=b.checked;update()})
 document.querySelectorAll('[data-err]').forEach(b=>b.onchange=()=>{
  const {s,err}=b.dataset
  r.errors[s]=b.checked?[...r.errors[s],err]:r.errors[s].filter(x=>x!==err);update()
 })
 $('#reason').oninput=e=>{r.rationale=e.target.value;update()}
 $('#rewrite').oninput=e=>{r.correction=e.target.value;update()}
 if(c.key)$('#peek').onclick=()=>{preview=true;$('#answer').innerHTML=reference();$('#answer').scrollIntoView({block:'nearest'})}
 $('#submit').onclick=()=>{
  const fail=msg=>$('#error').textContent=msg
  if(sides.some(s=>r.scores[s].includes(0)))return fail(t('Rate all 14 fields.','Chấm đủ 14 ô.'))
  if(sides.some(s=>r.critical[s]&&!r.errors[s].length))return fail(t('Select a category for each critical error.','Chọn loại lỗi cho mỗi bên bị đánh dấu nghiêm trọng.'))
  if(!r.rationale.trim())return fail(t('Explain your choice.','Nhập lý do lựa chọn.'))
  r.preference=evaluate(r).preference;r.done=true;update();draw();$('.result').scrollIntoView({block:'center'})
 }
}

function library(){
 $('#view').innerHTML=`<h1>${t('Case library','Thư viện bài tập')}</h1><p>${t('12 original exercises and 88 generated variations. Practice keys are illustrative.','12 bài riêng và 88 biến thể tự sinh. Đáp án dùng để luyện tập.')}</p>
 <div class="tabs space"><input id="query" class="wide" aria-label="${t('Search','Tìm kiếm')}" placeholder="${t('Search by ID or prompt','Tìm theo mã hoặc nội dung')}" value="${escapeHTML(query)}">
 <select id="category" aria-label="${t('Category','Nhóm')}"><option value="">${t('All categories','Mọi nhóm')}</option>${['tickets','support','python','translation','custom'].map(k=>'<option>'+k+'</option>').join('')}</select>
 <select id="status" aria-label="${t('Status','Trạng thái')}"><option value="">${t('Any status','Mọi trạng thái')}</option><option value="done">${t('Completed','Đã chấm')}</option><option value="todo">${t('Unfinished','Chưa xong')}</option></select><button id="clear">${t('Reset','Đặt lại')}</button></div><span class="tag" id="found"></span><div class="list"></div>`
 const show=()=>{
  const matches=all().filter(c=>(c.id+' '+c.prompt).toLowerCase().includes(query.toLowerCase().trim())&&(!filter||c.category===filter)&&(!status||Boolean(state.reviews[c.id]?.done)===(status==='done')))
  $('#found').textContent=matches.length+t(' results',' kết quả')
  list(matches)
 }
 $('#category').value=filter;$('#status').value=status
 $('#query').oninput=e=>{query=e.target.value;show()}
 $('#category').onchange=e=>{filter=e.target.value;show()}
 $('#status').onchange=e=>{status=e.target.value;show()}
 $('#clear').onclick=()=>{query=filter=status='';library()};show()
}
function list(cases){
 $('.list').innerHTML=cases.map(c=>{
  const r=state.reviews[c.id]
  return `<button data-id="${c.id}"><span>${c.id} · ${c.category} ${r?.done?' · ✓ '+result(r.preference):r?.updated?' · '+t('Draft','Nháp'):''}</span>${escapeHTML(c.prompt)}</button>`
 }).join('')
 document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>go(0,b.dataset.id))
}
function reviewText(row){
 const {review:r,answers}=row
 const sections=['EvalLab · '+row.id+' · '+row.updated,row.prompt]
 for(const side of sides){
  sections.push(side+' · '+row[side]+'/100'+(r.critical[side]?' · '+t('Critical','Nghiêm trọng'):''),answers[side],
   labels().slice(0,7).map((name,i)=>name+' ('+weights[i]+'%)  '+r.scores[side][i]+'/5').join('\n'))
 }
 sections.push(t('Verdict','Kết luận')+' · '+result(row.preference),r.rationale)
 if(r.correction)sections.push(t('Suggested answer','Câu trả lời đề xuất'),r.correction)
 if(row.key)sections.push(t('Synthetic practice key','Đáp án mô phỏng')+' · '+result(row.key))
 return sections.join('\n\n')
}
function download(name,content){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([content],{type:name.endsWith('.txt')?'text/plain;charset=utf-8':name.endsWith('csv')?'text/csv':'application/json'}))
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
function pack(c){
 const review=state.reviews[c.id]
 const {A:answerA,B:answerB,...meta}=c
 return {...meta,answers:{A:answerA,B:answerB},review,...evaluate(review),updated:review.updated,rubric_version:'1.0'}
}
function analytics(){
 const cases=finished().sort((a,b)=>state.reviews[b.id].updated.localeCompare(state.reviews[a.id].updated))
 const rows=cases.map(pack),practice=rows.filter(x=>x.key),matched=practice.filter(x=>x.key===x.preference).length
 const metrics=[[t('Practice','Luyện tập'),practice.length+'/'+bank.length],[t('Your pairs','Cặp cá nhân'),rows.length-practice.length],[t('Key matches','Khớp tham chiếu'),practice.length?matched+'/'+practice.length:'—'],[t('Critical flags','Cờ nghiêm trọng'),rows.reduce((n,x)=>n+Number(x.review.critical.A)+Number(x.review.critical.B),0)]]
 $('#view').innerHTML=`<h1>${t('Review analytics','Thống kê đánh giá')}</h1><p>${t('One latest completed review per pair. Key matches cover practice only.','Chỉ tính lượt hoàn tất mới nhất mỗi cặp. Chỉ so đáp án với bài luyện.')}</p>
 <div class="stats">${metrics.map(([l,x])=>`<div class="panel"><p>${l}</p><div class="metric">${x}</div></div>`).join('')}</div>
 ${panel(t('Verdicts · all pairs','Kết luận · toàn bộ'),['A','B','tie','neither'].map(k=>{
  const n=rows.filter(r=>r.preference===k).length
  return `<div class="row space"><b>${result(k)}</b><progress class="wide" max="${rows.length||1}" value="${n}"></progress>${n}</div>`
 }).join(''))}
 <div class="row space"><h2>${t('Review history','Lịch sử')}</h2><div class="tabs"><button id="json">Export JSON</button><button id="csv">CSV</button></div></div>
 ${rows.length?'':'<p>'+t('Complete a review to enable export.','Hoàn tất một lượt chấm để xuất dữ liệu.')+'</p>'}<div class="list"></div>`
 list(cases)
 $('#csv').disabled=$('#json').disabled=!rows.length
 $('#json').onclick=()=>download('evallab.json',JSON.stringify(rows,null,2))
 $('#csv').onclick=()=>download('evallab.csv',csvReport(rows))
}
function custom(){
 $('#view').innerHTML=`<h1>${t('New response pair','Thêm cặp phản hồi')}</h1><p>${t('Use anonymized text. Saved locally in this browser.','Chỉ dùng nội dung đã ẩn danh. Lưu trên trình duyệt này.')}</p>
 <form class="panel">${[t('Prompt','Câu hỏi'),'A','B'].map((name,i)=>`<label>${name}<textarea required maxlength="12000" data-index="${i}">${escapeHTML(input[i])}</textarea></label>`).join('')}<p class="error" role="alert"></p><button class="primary">${t('Start review','Bắt đầu chấm')}</button></form>`
 $('form').oninput=e=>input[e.target.dataset.index]=e.target.value
 $('form').onsubmit=e=>{
  e.preventDefault()
  const [prompt,A,B]=input.map(x=>x.trim())
  if(!prompt||!A||!B||A===B){$('.error').textContent=t('Enter a question and two distinct answers.','Nhập câu hỏi và hai đáp án khác nhau.');return}
  const id='MY-'+Date.now()
  state.custom.unshift({id,category:'custom',prompt,A,B});input=['','',''];go(0,id)
 }
}
draw()
