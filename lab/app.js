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
const challenge=new URLSearchParams(location.search).get('dataset')==='challenge'
const fixture=challenge||new URLSearchParams(location.search).get('dataset')==='v1'
let lastSaved=null
if(!fixture)try{
 lastSaved=localStorage.getItem(key)
 if(lastSaved!==null)state=LocalData.lab(JSON.parse(lastSaved))
}catch{persistent=false}
function store(){
 if(fixture){
  $('#storage').textContent=t('Test data · changes last until reload','Dữ liệu thử · thay đổi chỉ giữ đến khi tải lại')
  return
 }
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
 if(fixture)$('#view').insertAdjacentHTML('afterbegin','<p class="tag"><a href="/data/">← Test data</a> · '+t('Temporary session','Phiên thử tạm thời')+'</p>')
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
 const blind=r.blind&&!r.done
 const order=blind?[...r.blind]:sides
 const name=s=>blind?['X','Y'][order.indexOf(s)]:s
 const color=s=>order.indexOf(s)?'b':'a'
 const form=labels().slice(0,7).map((l,i)=>`<div class="line"><span>${l} <em>${weights[i]}%</em></span>${order.map(s=>`<div class="${color(s)}">${[1,2,3,4,5].map(x=>`<button aria-label="${name(s)} ${l} ${x}" aria-pressed="${r.scores[s][i]===x}" data-side="${s}" data-index="${i}">${x}</button>`).join('')}</div>`).join('')}</div>`).join('')
 const progress=()=>[...r.scores.A,...r.scores.B].filter(Boolean).length+' / 14'
 const reference=()=>c.key?`<p>${t('Practice key','Tham chiếu mô phỏng')} · <b>${result(c.key)}</b></p>${escapeHTML(vi?c.vi:c.en)}`:''
 const markup=`<div class="row"><div><div class="tag">ITBENCH-VI · ${count()} / ${bank.length}</div><h1>${t('Compare responses','So sánh phản hồi')}</h1></div>
 <div class="tabs"><select id="case" aria-label="${t('Exercise','Bài tập')}">${all().map(x=>`<option value="${x.id}" ${x===c?'selected':''}>${x.id} · ${x.category}</option>`).join('')}</select>
 <button id="next">${t('Next','Tiếp theo')}</button></div></div>
 <section class="panel"><div class="row"><b class="tag">${t('PROMPT','YÊU CẦU')} · ${c.id}</b><span class="muted">${c.key?t('Synthetic practice','Bài mô phỏng'):t('Your input','Dữ liệu cá nhân')}</span></div><div class="prompt">${escapeHTML(c.prompt)}</div></section>
 <div class="tabs space">${r.done?(r.blind?'X → '+r.blind[0]+' · Y → '+r.blind[1]:''):blind?t('Blind review · mapping revealed on save','Chấm ẩn · mở nhãn sau khi lưu'):'<button id="blind">'+t('Shuffle and hide labels','Trộn và ẩn nhãn')+'</button>'}</div>
 <div class="dual">${order.map(s=>`<section class="card ${color(s)}"><b>${t('Response','Phản hồi')} ${name(s)}</b><div>${escapeHTML(c[s])}</div></section>`).join('')}</div>`
 $('#view').innerHTML=markup+(r.done?`
 <section class="panel result"><div class="row"><strong>${t('Verdict','Kết luận')} · ${result(r.preference)}</strong><b>A · ${evaluate(r).A}/100 &nbsp; B · ${evaluate(r).B}/100</b></div>
 <p>${t('Your reasoning','Nhận xét của bạn')}</p><pre>${escapeHTML(r.rationale)}</pre>
 ${r.correction?'<p>'+t('Rewrite','Bản sửa')+'</p><pre>'+escapeHTML(r.correction)+'</pre>':''}
 ${checks(r,order,name)}${reference()}<div class="tabs space"><button id="edit">${t('Edit review','Sửa bài')}</button><button id="textReport">${t('Review TXT','Báo cáo TXT')}</button><button id="export">JSON</button><button class="primary" id="another">${t('Next unfinished','Bài chưa chấm')}</button></div></section>`:`
 <section class="panel"><div class="row"><h2>${t('Scorecard','Bảng chấm')}</h2><span id="progress" class="badge">${progress()}</span></div>
 <details class="space"><summary>${t('Scoring guide','Hướng dẫn chấm')}</summary><p>${t('1 incorrect · 2 major issues · 3 partial · 4 minor issues · 5 meets the criterion. Multiply each rating by its weight and divide the sum by 5. A gap below 3 is a tie. A critical flag disqualifies the response. Flag both for neither.', '1 sai · 2 lỗi lớn · 3 đạt một phần · 4 lỗi nhỏ · 5 đáp ứng đầy đủ. Nhân điểm từng mục với trọng số rồi chia tổng cho 5. Chênh dưới 3 điểm là hòa. Loại phản hồi có lỗi nghiêm trọng. Đánh dấu cả hai nếu cả hai đều sai nghiêm trọng.')}</p></details>
 <div class="line heading"><span></span><div class="a"><b>${name(order[0])}</b></div><div class="b"><b>${name(order[1])}</b></div></div>${form}
 <div class="dual">${order.map(s=>`<div class="space"><b>${t('Issues','Lỗi')} · ${name(s)}</b><div class="checks">${tags.map((k,i)=>`<label><input type="checkbox" data-err="${k}" data-s="${s}" ${r.errors[s].includes(k)?'checked':''}>${labels()[i]}</label>`).join('')}</div><label class="error"><input type="checkbox" data-flag="${s}" ${r.critical[s]?'checked':''}>${t('Critical error','Lỗi nghiêm trọng')}</label></div>`).join('')}</div>
 ${checks(r,order,name)}
 <label>${t('Explain your decision','Giải thích lựa chọn')} *<textarea id="reason" maxlength="4000">${escapeHTML(r.rationale)}</textarea></label>
 <label>${t('Improved response (optional)','Phản hồi đã sửa (tùy chọn)')}<textarea id="rewrite" maxlength="4000">${escapeHTML(r.correction)}</textarea></label>
 <p role="alert" class="error" id="error"></p>
 <div class="tabs"><button class="primary" id="submit">${t('Save review','Lưu đánh giá')}</button>${c.key&&!blind?'<button id="peek">'+t('Show practice key','Xem tham chiếu')+'</button>':''}</div>
 <div id="answer">${preview&&!blind?reference():''}</div></section>`)+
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
 if($('#blind'))$('#blind').onclick=()=>{r.blind=Math.random()<.5?'AB':'BA';preview=false;update();draw()}
 $('#reviewLang').onchange=e=>{r.language=e.target.value;update()}
 for(const el of document.querySelectorAll('[data-check]'))el.oninput=()=>{
  r.evidence??={}
  const side=el.dataset.check
  r.evidence[side]??={claim:'',source:'',finding:'unchecked'}
  r.evidence[side][el.dataset.field]=el.value;update()
 }
 if($('#peek'))$('#peek').onclick=()=>{preview=true;$('#answer').innerHTML=reference();$('#answer').scrollIntoView({block:'nearest'})}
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
function checks(r,order,name){
 const options=[['unchecked',t('Unchecked','Chưa kiểm tra')],['supported',t('Supported','Có căn cứ')],['unsupported',t('Unsupported','Thiếu căn cứ')],['contradicted',t('Contradicted','Mâu thuẫn')],['fabricated',t('Fabricated source','Nguồn bịa đặt')]]
 const select=(opts,val)=>opts.map(([k,v])=>`<option value="${k}" ${k===val?'selected':''}>${v}</option>`).join('')
 const disabled=r.done?'disabled':''
 return `<details class="space"><summary>${t('Fact check & language','Kiểm chứng và ngôn ngữ')}</summary>
 <label>${t('Response language','Ngôn ngữ phản hồi')} <select id="reviewLang" ${disabled}>${select([['vi','Tiếng Việt'],['en','English'],['mixed',t('Mixed','Đa ngôn ngữ')],['other',t('Other','Khác')]],r.language||'vi')}</select></label>
 <div class="dual">${order.map(side=>{
  const e=r.evidence?.[side]||{}
  return `<div><b>${name(side)}</b>${['claim','source'].map((field,i)=>`<label>${i?t('Source or excerpt','Nguồn hoặc trích đoạn'):t('Claim','Nhận định')}<textarea ${disabled} maxlength="800" data-check="${side}" data-field="${field}">${escapeHTML(e[field]||'')}</textarea></label>`).join('')}
  <label>${t('Your finding','Kết quả kiểm tra')} <select ${disabled} data-check="${side}" data-field="finding">${select(options,e.finding)}</select></label></div>`
 }).join('')}</div></details>`
}
function agreement(rows,other){
 const pairs=[],map=new Map()
 for(const x of other){
  if(!x||typeof x.id!=='string'||map.has(x.id)||!['A','B','tie','neither'].includes(x.preference))throw Error()
  map.set(x.id,x)
 }
 for(const x of rows){
  const y=map.get(x.id)
  if(y&&x.prompt===y.prompt&&x.answers.A===y.answers?.A&&x.answers.B===y.answers?.B&&x.rubric_version===y.rubric_version)pairs.push([x.preference,y.preference])
 }
 const n=pairs.length
 if(!n)return '— (0)'
 const same=pairs.filter(([a,b])=>a===b).length
 const chance=['A','B','tie','neither'].reduce((v,k)=>v+pairs.filter(x=>x[0]===k).length*pairs.filter(x=>x[1]===k).length,0)/(n*n)
 return same+'/'+n+' · '+(100*same/n).toFixed(1)+'% · Cohen κ '+(chance===1?'—':((same/n-chance)/(1-chance)).toFixed(3))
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
 const findings=rows.flatMap(x=>Object.values(x.review.evidence||{})).map(e=>e.finding)
 $('.list').insertAdjacentHTML('beforebegin',panel(t('Evidence & agreement','Kiểm chứng và đồng thuận'),`
 <p>${t('Checked claims','Nhận định đã kiểm tra')} · ${findings.filter(k=>k!=='unchecked').length} · ${t('Unsupported, contradicted or fabricated','Thiếu căn cứ, mâu thuẫn hoặc nguồn bịa')} · ${findings.filter(k=>['unsupported','contradicted','fabricated'].includes(k)).length}</p>
 <button id="jsonl" ${rows.length?'':'disabled'}>JSONL</button>
 <label>${t('Compare another reviewer’s JSONL on identical pairs','So sánh tệp JSONL của người chấm khác trên cùng cặp')}<input type="file" id="compare" accept=".jsonl"></label><p role="status" id="agreement"></p>`))
 $('#jsonl').onclick=()=>download('evallab.jsonl',rows.map(x=>JSON.stringify(x)).join('\n')+'\n')
 $('#compare').onchange=async e=>{
  const f=e.target.files[0];if(!f)return
  try{
   if(f.size>10000000)throw Error()
   $('#agreement').textContent=agreement(rows,(await f.text()).trim().split(/\r?\n/).map(line=>JSON.parse(line)))
  }catch{$('#agreement').textContent=t('Check JSONL format, duplicate IDs and 10 MB limit.','Kiểm tra JSONL, mã trùng và giới hạn 10 MB.')}
 }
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

// Disposable assessment. Preserve the canonical response order in exported decisions.
function loadVietnameseChallenge(cases){
 if(!challenge)return
 const sessions=cases.map(c=>({c,order:Math.random()<.5?['A','B']:['B','A'],note:'',vote:null}))
 let pos=0,revealed=false,comparison=''
 const completed=()=>sessions.filter(x=>x.vote!==null)
 const records=()=>completed().map(({c,order,note,vote})=>({
  id:c.id,prompt:c.prompt,answers:{A:c.A,B:c.B},preference:vote,
  rationale:note,display_order:order.join(''),rubric_version:'VI-2.0'
 }))
 function render(){
  document.documentElement.lang=vi?'vi':'en'
  $('#lang').textContent=vi?'EN':'VI'
  $('#nav').innerHTML='<a href="/data/v2/">← Data Hub 2.0</a>'
  $('#storage').textContent=t('Temporary session. Export before reloading.','Phiên tạm thời. Xuất kết quả trước khi tải lại trang.')
  const {c,order,vote,note}=sessions[pos]
  const opts=[[order[0],'X'],[order[1],'Y'],['tie',t('Both correct','Cả hai đúng')],['neither',t('Both incorrect','Cả hai sai')]]
  const done=completed().length,total=sessions.length
  const hit=completed().filter(x=>x.vote===x.c.key).length
  const label=k=>opts.find(pair=>pair[0]===k)[1]
  $('#view').innerHTML=`<div class="row"><h1>${t('Vietnamese challenge','Thử thách tiếng Việt')}</h1><span class="badge" id="tally">${done} / ${total} · ${t('reviewed','đã chấm')}</span></div>
   <p class="muted">${t('Judge correctness, evidence and explicit constraints. Positions are randomized. This session is not saved.','Xét tính đúng, căn cứ và yêu cầu cụ thể. Thứ tự câu trả lời được trộn. Phiên này không tự lưu.')}</p>
   <section class="panel"><div class="tag">${pos+1} / ${total} · ${escapeHTML(c.category)}</div><div class="prompt">${escapeHTML(c.prompt)}</div></section>
   <div class="dual">${order.map((s,i)=>`<section class="card ${i?'b':'a'}"><b>${i?'Y':'X'}${revealed?' = '+s:''}</b><div>${escapeHTML(c[s])}</div></section>`).join('')}</div>
   <section class="panel"><h2>${t('Which answer is correct?','Câu nào đúng?')}</h2>
   <div class="tabs">${opts.map(([v,txt],i)=>`<button data-vote="${i}" aria-pressed="${vote===v}" class="${vote===v?'primary':''}" ${revealed?'disabled':''}>${txt}</button>`).join('')}</div>
   <label>${t('Optional rationale','Lý do (tùy chọn)')}<textarea maxlength="1500" id="rationale" ${revealed?'disabled':''}>${escapeHTML(note)}</textarea></label>
   ${revealed?`<p class="tag">${hit}/${total} · ${t('Provisional key','Nhãn tạm thời')}: ${label(c.key)}</p><p id="why">${escapeHTML(c.vi)}</p>`:''}
   <div class="row space"><button id="backCase" ${pos===0?'disabled':''}>${t('Previous','Trước')}</button>
   <select id="jump" aria-label="${t('Question','Câu hỏi')}">${sessions.map((x,i)=>`<option value="${i}" ${i===pos?'selected':''}>${i+1} ${x.vote?'✓':''}${revealed&&x.vote!==x.c.key?' · ≠':''}</option>`).join('')}</select>
   <button class="primary" id="nextCase" ${pos===total-1?'disabled':''}>${t('Next','Tiếp')}</button></div></section>
   <div class="tabs space"><button id="downloadVotes" ${done?'':'disabled'}>${t('Export','Xuất')} JSONL · ${done}</button>
   ${revealed?'':`<button id="reveal" ${done!==total?'disabled':''}>${t('Lock & reveal after all 24','Khóa và xem đáp án sau 24 câu')}</button>`}</div>
   <p>${t('Reference labels are AI-generated and pending independent review. Export includes your notes.','Nhãn tham chiếu do AI tạo, chưa được thẩm định độc lập. Tệp xuất gồm cả ghi chú của bạn.')}</p>
   <label style="display:block;max-width:100%">${t('Compare peer JSONL after all 24','So sánh JSONL người chấm khác sau 24 câu')} <input id="peer" type="file" accept=".jsonl" ${done===total?'':'disabled'}></label>
   <p id="peerResult" role="status">${escapeHTML(comparison)}</p>`
  document.querySelectorAll('[data-vote]').forEach(b=>b.onclick=()=>{
   sessions[pos].vote=opts[+b.dataset.vote][0];comparison='';render()
   document.querySelector('[data-vote="'+b.dataset.vote+'"]').focus({preventScroll:true})
  })
  $('#rationale').oninput=e=>{sessions[pos].note=e.target.value}
  const jump=i=>{pos=i;render();window.scrollTo(0,0)}
  $('#backCase').onclick=()=>jump(pos-1)
  $('#nextCase').onclick=()=>jump(pos+1)
  $('#jump').onchange=e=>jump(+e.target.value)
  $('#downloadVotes').onclick=()=>download('vi-challenge.jsonl',records().map(x=>JSON.stringify(x)).join('\n')+'\n')
  if(!revealed)$('#reveal').onclick=()=>{revealed=true;jump(0)}
  $('#peer').onchange=async e=>{
   const input=e.target,f=input.files[0];if(!f)return
   try{
    if(f.size>2000000)throw Error()
    const other=(await f.text()).trim().split(/\r?\n/).map(x=>JSON.parse(x))
    if(!input.isConnected)return
    const match=agreement(records(),other)
    if(other.length!==total||!match.includes('/'+total+' ·'))throw Error()
    comparison=match
   }catch{comparison=t('Upload a full matching export under 2 MB.','Cần đủ 24 câu khớp, tệp tối đa 2 MB.')}
   $('#peerResult').textContent=comparison
  }
 }
 $('#lang').onclick=()=>{vi=!vi;render()}
 render()
}

function loadReviewFixture(records){
 if(!fixture)return
 const custom=records.map(({id,category,prompt,answers})=>({id,category,prompt,...answers}))
 state=LocalData.lab({current:custom[0].id,custom,reviews:Object.fromEntries(records.map(x=>[x.id,x.review]))})
 page=2
 draw()
}
if(fixture){
 const script=document.createElement('script')
 script.src=challenge?'/data/v2/challenge.js':'/data/evallab/demo.js'
 script.onerror=()=>$('#view').textContent='Test data unavailable · Không tải được mẫu'
 document.head.append(script)
}else draw()
