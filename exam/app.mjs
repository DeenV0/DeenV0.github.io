import {norm,parse,header,pasted,keys,assemble,matrix,grade} from './core.mjs'
import {workbook,fromCSV} from './files.mjs'
import * as pages from './viewer.mjs'
import * as cloud from './cloud.mjs'
import {analyze,compare,confidenceAt,levels,setAnswer} from './focus.mjs'
import {renderAudit,confidenceControls,renderInsights,escapeText as e} from './insights.mjs'
import {editor,cleanPool,fillMissing} from './repair.mjs'
import {repairUI} from './repair-ui.mjs'
import {audit} from './audit.mjs'
import {example} from './examples.mjs'
const $=s=>document.querySelector(s), app=$('#app'), dlg=$('#dialog')
const unique=a=>[...new Set(a)]
const opts=a=>a.map(x=>`<option value="${e(x)}">${e(x)}</option>`).join('')
const error=x=>{const t=dlg.open?$('#modal .error'):$('#error');if(t){t.textContent=x.message||x;t.scrollIntoView({block:'nearest'})}}
const alertBox='<p class="error" role="alert" id="error"></p>'
function popup(html){$('#modal').innerHTML=html+'<div class="error" role="alert"></div>';if(!dlg.open)dlg.showModal()}
$('#close').onclick=()=>dlg.close()
function confirmBox(title,msg,cb){
 popup(`<h2>${title}</h2><p>${msg}</p><div class="actions"><button id="cancel">Quay lại</button><button class="primary" id="yes">${title}</button></div>`)
 $('#cancel').onclick=()=>dlg.close()
 $('#yes').onclick=()=>{dlg.close();cb()}
}
let original=null,bank,name='',s=null,pos=0,interval,loading=false,filter='all'
const running=()=>s&&!s.finished
let edits=null,exported=null
const unsaved=()=>edits&&edits.items!==exported&&edits.diff.length>0
function leaveBank(){
 if(unsaved())confirmBox('Rời ngân hàng','Bạn có thay đổi trong phiên. Để tải Excel, hãy trở về màn hình tạo đề trước khi rời.',home)
 else home()
}
window.addEventListener('beforeunload',ev=>{if(running()||unsaved()){ev.preventDefault();ev.returnValue=true}})
$('#brand').onclick=()=>{if(!loading)running()?confirmBox('Rời bài làm','Bài chưa nộp có thể mất. Chỉ bài đã đồng bộ mới có thể mở lại.',home):leaveBank()}
function top(){window.scrollTo(0,0)}
function home(){
 original=null;edits=null;exported=null
 if(new URL(location.href).searchParams.has('example'))history.replaceState(null,'',location.pathname)
 clearInterval(interval);s=null;pos=0;bank=null;pages.reset();cloud.detach()
 const paths=['M4 3h16v18H4zM4 9h16M4 15h16M10 9v12','M5 3h10l4 4v14H5zM14 3v5h5M8 13h8M8 17h5','M4 5h16M12 5v15M8 20h8']
 app.innerHTML=`<div id="workspace"></div><section class="hero"><div><span class="tag">Ôn thi trực tuyến</span><h1>Tự tạo đề.<br>Biết điểm ngay.</h1>
 <p>Tạo bài luyện từ tài liệu có sẵn. Đặt giờ, làm bài và xem ngay kết quả theo đáp án của bạn.</p>
 <div class="actions"><button class="primary" id="demo">Làm thử 12 câu →</button><a href="sample.csv" download>Tải mẫu CSV ↓</a></div></div><img src="cover.svg" alt=""></section>
 <h2 id="materials">Bạn có tài liệu dạng nào?</h2><div class="cols">
 ${[['Ngân hàng câu hỏi','Sửa đáp án, lọc câu trùng và trộn đề từ bảng tính.','Excel, CSV'],['Đề giấy hoặc PDF','Giữ nguyên hình vẽ, làm trên phiếu trả lời.','PDF, JPG, PNG'],['Văn bản','Dán câu hỏi và các lựa chọn từ tài liệu.','Dán nội dung, TXT']].map(([a,b,c],i)=>`<button class="card" id="mode${i}"><svg viewBox="0 0 24 24" class="icon" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[i]}"/></svg><strong>${a}</strong><span>${b}</span><b>${c} →</b></button>`).join('')}</div>
 <section class="showcase"><div><span class="tag">Bản thử · Không cần đăng nhập</span><h3>Cùng đúng 8/12 câu, nên ôn gì trước?</h3><p>So sánh hai cách ôn hoặc <a href="?example=shuffle">thử sửa khóa trên 24 mã đề</a>.</p></div><a class="button" href="demo/">Xem tình huống →</a></section>
 <div class="note hint">Chế độ khách không lưu bài sau khi rời trang. Tệp của bạn được đọc trực tiếp trên trình duyệt.</div>${alertBox}
 <details><summary>Chuẩn bị tệp và đáp án</summary><p>Excel và CSV cần cột Câu hỏi, A, B, C, D và Khóa. Có thể thêm Đề, Câu, Chủ đề, Ngữ liệu, Giải thích. Để trống các phương án nếu là câu trả lời ngắn. Ghi đáp án ngắn vào Khóa. Mỗi câu chọn một phương án.</p>
 <p>Với ảnh hoặc PDF, chuẩn bị đáp án dạng 1A 2B 3C. Không có khóa vẫn có thể luyện, chưa tính điểm. Khi đề có công thức hoặc hình, ưu tiên giữ đề gốc.</p>
 <a href="prompt.txt" download>Tải hướng dẫn chuyển đổi bằng AI (tùy chọn)</a><p class="hint">Chỉ dùng với nội dung được phép chia sẻ và đã loại bỏ thông tin riêng tư. Cần kiểm tra kết quả và chuyển sang mẫu CSV trước khi nhập.</p></details>`
 $('#demo').onclick=async()=>{try{
  const demo=$('#demo');demo.disabled=true
  const r=await fetch('sample.csv');if(!demo.isConnected)return;if(!r.ok)throw Error('Chưa tải được đề mẫu.')
  name='Đề mẫu · Kiến thức tổng hợp';bank=parse(fromCSV(await r.text()));start(bank.items,0)
 }catch(x){if($('#demo'))$('#demo').disabled=false;error(x)}}
 for(let i=0;i<3;i++)$('#mode'+i).onclick=()=>input(i)
 cloud.dashboard()
 top()
}
const back='<button class="link" id="back">← Chọn lại tài liệu</button>'
function input(mode){
 const paper=mode===1
 app.innerHTML=`<div class="narrow">${back}<section class="panel stack"><h2>${['Nhập ngân hàng câu hỏi','Làm bài theo đề gốc','Dán câu hỏi'][mode]}</h2>
 <label class="drop">Chọn tệp hoặc kéo thả vào đây<input id="file" type="file" ${paper?'multiple':''} accept="${['.xlsx,.csv','.pdf,.png,.jpg,.jpeg','.txt'][mode]}"><small>${['XLSX hoặc CSV UTF-8 · 5 MB · 2.000 câu · 20 trang tính · Chỉ dùng giá trị tĩnh','1 PDF tối đa 50 trang hoặc 10 ảnh · tổng 20 MB','TXT · 500.000 ký tự'][mode]}</small></label>
 <div id="extra"></div>${alertBox}</section></div>`
 $('#back').onclick=()=>{if(!loading)home()}
 if(mode===0)$('#extra').innerHTML='<p>Đặt tên cột trong 20 dòng đầu của Excel. Với CSV, dùng dòng đầu cho tên cột.</p><a href="sample.csv" download>Tải bảng mẫu ↓</a> · <a href="?example=shuffle">Thử sửa đáp án trên đề mẫu →</a>'
 if(mode===2){
  $('#extra').innerHTML=`<label>Mỗi phương án một dòng<textarea rows="9" id="paste" placeholder="Câu 1. 2 + 3 bằng bao nhiêu?&#10;A. 4&#10;B. 5&#10;Đáp án: B&#10;&#10;Câu 2. …"></textarea></label><button id="convert" class="primary">Kiểm tra câu hỏi</button>`
  $('#convert').onclick=()=>{try{name='Văn bản';bank=pasted($('#paste').value);configure()}catch(x){error(x)}}
 }
 const file=$('#file'),drop=$('.drop')
 drop.ondragover=ev=>{ev.preventDefault();drop.classList.add('drag')}
 drop.ondragleave=()=>drop.classList.remove('drag')
 drop.ondrop=ev=>{ev.preventDefault();drop.classList.remove('drag');load([...ev.dataTransfer.files])}
 file.onchange=()=>load([...file.files])
 async function load(list){
  if(loading||!list.length)return
  if(mode===0)$('#extra').replaceChildren()
  loading=true;file.disabled=true;$('#error').textContent='Đang đọc…'
  if($('#convert'))$('#convert').disabled=true
  try{
   const f=list[0];name=f.name
   if(paper){await pages.openPages(list);paperSetup();return}
   if(f.size>5000000||list.length!==1)throw Error('Chọn một tệp tối đa 5 MB.')
   if(mode===2){$('#paste').value=await f.text();$('#error').textContent='';return}
   if(/\.csv$/i.test(name)){bank=parse(fromCSV(await f.text()));configure();return}
   if(!/\.xlsx$/i.test(name))throw Error('Cần tệp .xlsx hoặc .csv.')
   const sheets=await workbook(await f.arrayBuffer())
   const choices=sheets.filter(t=>header(t.rows))
   if(!choices.length)throw Error('Không thấy trang có cột Câu hỏi và các phương án. Xem mẫu CSV.')
   const use=i=>{bank=parse(choices[i].rows,sheets);configure()}
   if(choices.length===1){use(0);return}
   $('#error').textContent=''
   $('#extra').innerHTML=`<label>Trang tính<select id="sheet">${opts(choices.map(t=>t.name))}</select></label><button class="primary" id="use">Dùng trang này</button>`
   $('#use').onclick=()=>{try{use($('#sheet').selectedIndex)}catch(x){error(x)}}
  }catch(x){
   pages.reset()
   error(({limit:'Tệp vượt giới hạn hoặc có macro.',formula:'Hãy sao chép và dán dưới dạng giá trị trước khi nhập.',shape:'Kiểm tra số cột và dấu phân cách CSV.',xlsx:'Tệp Excel không hợp lệ hoặc đã mã hóa.'})[x.message]||x.message||'Không đọc được tệp.')
  }finally{loading=false;file.disabled=false;if($('#convert'))$('#convert').disabled=false}
 }
 top()
}
const timer=m=>`<label>Thời gian (phút, 0 để không giới hạn)<input type="number" min="0" max="600" id="minutes" value="${m}"></label>`
function readTime(){
 const t=Number($('#minutes').value)
 if(!Number.isInteger(t)||t<0||t>600)throw Error('Chọn 0–600 phút.')
 return t
}
const keyBox=`<label>Khóa đáp án (tùy chọn)<textarea id="answerkey" placeholder="1A 2C 3B 4D"></textarea></label><label>Hoặc đọc khóa từ TXT<input type="file" id="keyfile" accept=".txt"></label><p class="hint">Đánh số liên tục từ 1 theo thứ tự câu. Kiểm tra đúng mã đề. Để trống nếu chỉ luyện.</p>`
function bindKey(){
 $('#keyfile').onchange=async ev=>{
  const f=ev.target.files[0];if(!f)return
  if(f.size>100000)return error('Khóa quá dài.')
  const dest=$('#answerkey'),v=await f.text()
  if(dest.isConnected&&ev.target.files[0]===f)dest.value=v
 }
}
function paperSetup(){
 app.innerHTML=`${back}<div class="split stack"><div class="panel"><h3>${e(name)}</h3><div id="viewer"></div></div><aside class="panel"><h2>Phiếu trả lời</h2>
 <label>Số câu<input id="size" type="number" min="1" max="500" value="40"></label><label>Phương án<select id="letters">${opts(['ABCD','AB','ABC','ABCDE','ABCDEF'])}</select></label>
 ${keyBox}${timer(0)}${alertBox}<button class="primary" id="go">Kiểm tra phiếu</button></aside></div>`
 $('#back').onclick=home;pages.show($('#viewer'));bindKey()
 $('#go').onclick=()=>{try{
  const n=Number($('#size').value)
  if(!Number.isInteger(n)||n<1||n>500)throw Error('Nhập 1–500 câu.')
  const a=keys($('#answerkey').value,n),letters=$('#letters').value
  if(a.some(x=>!letters.includes(x)))throw Error('Khóa có lựa chọn ngoài phạm vi.')
  const m=readTime()
  const items=Array.from({length:n},(_,i)=>({id:String(i+1),no:String(i+1),title:'Câu '+(i+1),opts:[...letters].map(()=>''),key:a[i]||''}))
  confirmBox('Bắt đầu làm bài',a.length?`${n} câu · Kiểm tra lại khóa<br>${a.map((x,i)=>(i+1)+x).join(' · ')}`:n+' câu chưa có khóa. Bạn có thể thêm đáp án sau khi nộp.',()=>start(items,m,null,true))
 }catch(x){error(x)}}
 top()
}
function configure(){
 const papers=unique(bank.items.map(q=>q.paper)),topics=unique(bank.items.map(q=>q.topic).filter(Boolean))
 app.innerHTML=`<div class="narrow">${back}<section class="panel stack"><span class="tag">${bank.items.length} câu · ${papers.length} đề · ${topics.length} chủ đề</span><h2>${e(name)}</h2>
 <div id="audit"></div><div id="repair"></div>
 <label>Cách tạo đề<select id="mode"><option value="original">Giữ nguyên đề</option>${bank.ca?'<option value="matrix">Tạo đề mới theo ma trận CA4</option>':''}<option value="mix">Trộn câu từ ngân hàng</option></select></label>
 <label id="paperLabel">Mã đề<select id="paper">${opts(papers)}</select></label>
 <div id="mix" hidden><label>Chủ đề<select id="topic"><option value="">Tất cả chủ đề</option>${opts(topics)}</select></label><label>Số câu<input type="number" id="size" min="1" value="${Math.min(bank.items.length,20)}"></label><label class="clean-group"><input type="checkbox" id="clean">Chỉ lấy câu có khóa, không trùng và không mâu thuẫn</label><p id="cleanNote" role="status"></p><p class="hint">Giữ nguyên nhóm ngữ liệu. Khi lọc chủ đề, loại các nhóm chứa nhiều chủ đề. Đề trộn chấm trên thang 10.</p></div>
 <div class="note" id="preview"></div><div id="missing" hidden>${keyBox}<button id="fillBank">Xem trước và điền khóa vào ngân hàng</button><p class="hint">Nếu chỉ bấm bắt đầu làm bài, khóa nhập ở đây chỉ dùng trong lượt này.</p></div>${timer(bank.ca?150:0)}
 <div id="saveBank"></div>${alertBox}<button class="primary" id="go">Bắt đầu làm bài →</button></section></div>`
 $('#back').onclick=leaveBank;bindKey()
 if(!edits||edits.items!==bank.items){edits=editor(bank.items);exported=null}
 let pool,mix,essay,byMatrix,suspect
 const refreshAudit=()=>{suspect=renderAudit($('#audit'),bank.items,repair.open)}
 const repair=repairUI($('#repair'),bank,edits,items=>{
  bank={...bank,items}
  refreshAudit()
  change(true)
  cloud.bank(bank,edits.diff.length?'Bản sửa · '+name:name)
 },snapshot=>{exported=snapshot})
 refreshAudit()
 $('#fillBank').onclick=()=>{
  try{
   const changes=fillMissing(bank.items,pool,keys($('#answerkey').value,pool.length))
   if(!changes.length)throw Error('Không có câu trống để điền.')
   repair.confirmFill(changes)
  }catch(x){error(x)}
 }
 function change(edited=false){
  $('#error').textContent=''
  mix=$('#mode').value==='mix';byMatrix=$('#mode').value==='matrix'
  $('#mix').hidden=!mix;$('#paperLabel').hidden=mix
  const p=$('#paper').value,t=$('#topic').value
  const skip=new Set(bank.items.filter(q=>q.ctx&&q.topic!==t).map(q=>JSON.stringify([q.paper,q.ctx])))
  pool=bank.items.filter(q=>mix?!t||q.topic===t&&!skip.has(JSON.stringify([q.paper,q.ctx])):q.paper===p)
  const clean=mix&&$('#clean').checked
  $('#cleanNote').textContent=''
  if(clean){
   const total=pool.length,cut=cleanPool(bank.items,pool)
   pool=cut.items
   $('#cleanNote').textContent='Dùng được '+pool.length+'/'+total+' câu. Loại '+cut.unsafe+' câu do thiếu hoặc mâu thuẫn khóa và '+cut.repeat+' câu do trùng, tính cả nhóm ngữ liệu đi kèm.'
  }
  if(mix){
   const size=$('#size')
   if(+size.value>pool.length||+size.value<1||size.value===size.max)size.value=Math.min(pool.length,20)
   size.max=pool.length
  }
  if(!mix&&pool.every(q=>/^\d+$/.test(q.no)))pool.sort((a,b)=>Number(a.no)-Number(b.no))
  essay=!mix&&bank.ca?bank.writing[p]:null
  const missing=pool.filter(q=>!q.key).length
  $('#missing').hidden=mix||!missing||pool.some(q=>!q.opts.length)
  if(!edited||$('#missing').hidden){
   $('#answerkey').value=''
   $('#keyfile').value=''
  }
  $('#preview').innerHTML=`${byMatrix?'Chọn mã đề làm mẫu. Giữ chủ đề, mức độ, nhóm câu và bài viết của đề mẫu.<br>':''}<b>${pool.length} câu · ${pool.filter(q=>!q.opts.length).length} trả lời ngắn${essay?' · 1 tự luận':''}</b><br>${missing?missing+' câu chưa có khóa. Chưa tính điểm các câu này.':'Đã có khóa cho từng câu.'}${essay?'<br>Thang luyện tập CA4 · 70 điểm chuyên môn + 30 điểm tự chấm.':''}<details><summary>Xem trước câu đầu</summary>${e(pool[0]?.title)}</details>`
  if(!pool.length)$('#preview').textContent='Không có câu phù hợp. Thử đổi chủ đề, bỏ bộ lọc hoặc sửa các đáp án trước.'
  $('#go').disabled=!pool.length
 }
 for(const id of ['mode','paper','topic','clean'])$('#'+id).onchange=()=>change()
 change()
 $('#go').onclick=()=>{try{
  const items=byMatrix?matrix(bank.items,pool):mix?assemble(pool,Number($('#size').value)):pool.map(q=>({...q}))
  if(!$('#missing').hidden){
   const a=keys($('#answerkey').value,items.length)
   a.forEach((k,i)=>{if(items[i].key&&items[i].key!==k||!items[i].opts['ABCDEF'.indexOf(k)])throw Error('Khóa xung đột ở vị trí '+(i+1));items[i].key=k})
  }
  const minutes=readTime()
  let check=suspect
  if(!$('#missing').hidden&&$('#answerkey').value.trim()){
   const entered=new Map(items.map(q=>[q.id,q]))
   const all=bank.items.map(q=>entered.get(q.id)??q)
   check=new Set(audit(all).conflicts.flat().map(i=>all[i].id))
  }
  const affected=items.filter(q=>check.has(q.id)).length
  if(affected){
   confirmBox('Dùng khóa hiện tại',`Có ${affected} câu trùng nội dung nhưng khác đáp án trong ngân hàng. Hãy kiểm tra tệp gốc. Nếu tiếp tục, điểm sẽ theo khóa của từng câu.`,()=>start(items,minutes,essay))
  }else start(items,minutes,essay)
 }catch(x){error(x)}}
 cloud.bank(bank,edits.diff.length?'Bản sửa · '+name:name);top()
}
function start(items,minutes,essay=null,paper=false,baseline=null,roundName=''){
 if(!baseline)original=null
 const now=Date.now()
 const title=paper||!bank||bank.items===items?name:name+($("#paper")?$("#mode").value==="mix"?" · Trộn câu":($("#mode").value==="matrix"?" · Ma trận ":" · Đề ")+$("#paper").value:"")
 s={id:crypto.randomUUID(),name:roundName||title,items,confidence:[],baseline,answers:items.map(()=>''),flags:[],manual:{},essay,body:'',mark:'',ca:!!essay,paper,started:now,deadline:minutes?now+minutes*60000:null}
 pos=0;cloud.detach();run()
}
function practice(round){
 const source=s
 original??=source
 const items=round.map(r=>source.items[r.index])
 start(items,0,null,!!source.paper,round,'Ôn tập · '+original.name)
}
function backToOriginal(){
 cloud.detach();s=original;original=null;pos=0;filter='all'
 results();top()
}
function tick(){
 if(!running())return
 const seconds=Math.max(0,s.deadline?Math.ceil((s.deadline-Date.now())/1000):Math.floor((Date.now()-s.started)/1000))
 if($('#time'))$('#time').textContent=[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
 if(s.deadline&&!seconds)finish()
}
const wideExam=matchMedia('(min-width:801px)')
wideExam.addEventListener('change',()=>{
 if(running()&&$('#pageSize'))go(pos,true)
})
function run(){
 clearInterval(interval)
 app.innerHTML=`<div class="row strip exam-heading"><strong>${e(s.name)}</strong><div><small>${s.deadline?'Còn lại':'Đã làm'} </small><span class="clock" id="time"></span></div></div>
 <div class="split exam-layout"><section class="panel ${s.paper?'sheet':''}"><div id="viewer"></div><div id="question"></div>
 ${s.paper?'':`<nav class="row exam-footer" aria-label="Chuyển trang đề thi">
 <button id="pageBack">← Trang trước</button><small id="pageInfo" aria-live="polite"></small><button id="pageForward" class="primary"></button>
 </nav>`}</section>
 <aside class="panel"><h3 id="count"></h3><div class="meter"><div id="bar"></div></div>
 ${s.paper?'':`<div class="exam-paging">
 <label class="row">Câu mỗi trang<select id="pageSize"><option>10</option><option>20</option><option value="all">Tất cả</option></select></label>
 </div>`}
 <div id="nav" class="nav"></div><p class="hint">Xanh lá · Đã làm<br>Gạch vàng · Đánh dấu xem lại</p>
 <button id="submit" class="primary full">Nộp bài</button><div id="syncBtn"></div></aside></div>`
 if(s.paper&&!s.receipt)pages.show($('#viewer'))
 if($('#pageSize'))$('#pageSize').onchange=()=>go(pos,true)
 $('#nav').onclick=ev=>{if(ev.target.hasAttribute('data-n'))go(+ev.target.dataset.n)}
 $('#submit').onclick=submit
 cloud.attach(s)
 go(pos,true);interval=setInterval(tick,500);tick()
}
function done(){return s.answers.filter(norm).length}
function nav(){
 const n=s.items.length,answered=done()
 $('#count').textContent=answered+' / '+n+' câu đã làm'
 $('#bar').style.width=100*answered/n+'%'
 $('#nav').innerHTML=[...s.answers,...(s.essay?[s.body]:[])].map((a,i)=>`<button data-n="${i}" class="${i===pos?'current':norm(a)?'answered':''} ${s.flags[i]?'flag':''}">${i===n?'TL':i+1}</button>`).join('')
 const current=$('#nav .current')
 $('#nav').scrollTop=current.offsetTop-$('#nav').offsetTop-70
}
function go(i,rebuild=false){
 pos=i
 const size=$('#pageSize'),view=$('#question'),total=s.items.length+Number(!!s.essay)
 const step=wideExam.matches&&size?(size.value==='all'?total:Number(size.value)):1
 const start=Math.floor(i/step)*step,end=Math.min(total,start+step)
 if(rebuild||!view.querySelector(`[data-index="${i}"]`)){
  view.replaceChildren()
  for(let k=start;k<end;k++)renderQuestion(view,k,k===start?'':'-'+k)
  if(size){
   $('#pageInfo').textContent=`Trang ${1+start/step} / ${Math.ceil(total/step)}`
   $('#pageBack').disabled=!start
   $('#pageForward').textContent=end===total?'Nộp bài':'Trang sau →'
   $('#pageBack').onclick=()=>go(start-step)
   $('#pageForward').onclick=()=>end===total?submit():go(end)
  }
 }
 nav()
 const offset=$('.exam-heading').offsetHeight+12
 $('.exam-layout').style.setProperty('--exam-offset',offset+'px')
 if(!s.paper){
  const target=view.querySelector(`[data-index="${i}"]`)
  if(step===1||i===start)top()
  else window.scrollBy(0,target.getBoundingClientRect().top-offset)
 }
}
function renderQuestion(view,i,suffix){
 const q=s.items[i],n=s.items.length,last=i===n-1+Number(!!s.essay)
 const card=document.createElement('div')
 card.className='exam-question'
 card.dataset.index=i
 view.append(card)
 card.innerHTML=q?`<div class="tag">Câu ${i+1} / ${n} ${s.baseline?' · Gốc #'+e(s.baseline[i]?.original):''} ${e(q.topic||'')}</div>
 ${q.ctx?`<div class="context">${e(q.ctx)}</div>`:''}
 <div class="text">${e(q.title)}</div>
 ${q.opts.length?q.opts.map((x,j)=>`<button class="option" data-answer="${'ABCDEF'[j]}" aria-pressed="${s.answers[i]==='ABCDEF'[j]}"><b>${'ABCDEF'[j]}</b>${e(x)}</button>`).join(''):`<label>Trả lời ngắn<input maxlength="800" id="short${suffix}" autocomplete="off" value="${e(s.answers[i])}"></label>`}`:
 `<span class="tag">Nghị luận · 30 điểm</span><div class="text">${e(s.essay.prompt)}</div><label>Bài viết<textarea id="body" rows="12" maxlength="30000">${e(s.body)}</textarea></label><small id="words"></small>`
 const single=s.paper||!wideExam.matches
 const flagButton=`<button class="link" id="flag${suffix}"></button>`
 const controls=single?`<button id="prev${suffix}" ${i?'':'disabled'}>← Trước</button>${flagButton}<button id="next${suffix}">${last?'Nộp bài':'Tiếp →'}</button>`:flagButton
 card.insertAdjacentHTML('beforeend',`<div class="row stack">${controls}</div>
 <div id="confidence${suffix}"></div>`)
 const changed=()=>{pos=i;nav();cloud.changed(s)}
 const flag=$('#flag'+suffix)
 const updateFlag=()=>flag.textContent=s.flags[i]?'★ Bỏ dấu':'☆ Đánh dấu'
 updateFlag()
 flag.onclick=()=>{s.flags[i]=!s.flags[i];updateFlag();changed()}
 if(single){
  $('#prev'+suffix).onclick=()=>go(i-1)
  $('#next'+suffix).onclick=()=>last?submit():go(i+1)
 }
 if(!q){
  const count=()=>$('#words').textContent=(s.body.match(/\S+/g)||[]).length+' từ · Mục tiêu 500 từ'
  $('#body').oninput=ev=>{s.body=ev.target.value;count();changed()}
  count()
  return
 }
 const refresh=confidenceControls($('#confidence'+suffix),s,i,changed)
 const options=card.querySelectorAll('[data-answer]')
 options.forEach(b=>b.onclick=()=>{
  const v=b.dataset.answer;setAnswer(s,i,s.answers[i]===v?'':v);refresh()
  options.forEach(btn=>btn.setAttribute('aria-pressed',s.answers[i]===btn.dataset.answer))
  changed()
 })
 const short=card.querySelector('input')
 if(short)short.oninput=ev=>{setAnswer(s,i,ev.target.value);refresh();changed()}
}
function submit(){
 const empty=s.items.length-done()
 confirmBox('Xác nhận nộp bài',`Đã trả lời ${done()}/${s.items.length} câu. ${empty?'Còn '+empty+' câu trống. ':''}${s.essay&&!norm(s.body)?'Bạn chưa viết tự luận. ':''}Sau khi nộp, bạn chỉ có thể xem lại và tự chấm.`,finish)
 cloud.offerHistory(s)
}
function finish(){
 if(!running())return
 clearInterval(interval);dlg.close();s.finished=Date.now();filter='all';pos=0;cloud.changed(s,true);results();top()
}
const titles={right:'Đúng',wrong:'Sai',blank:'Bỏ trống',unknown:'Thiếu khóa',check:'Cần tự chấm'}
function results(){
 const g=grade(s),n=s.items.length
 const topics=new Map()
 for(const [i,q] of s.items.entries()){
  if(!q.topic)continue
  const x=topics.get(q.topic)||{right:0,n:0,pending:0}
  x.n++;if(g.states[i]==='right')x.right++
  if(['unknown','check'].includes(g.states[i]))x.pending++
  topics.set(q.topic,x)
 }
 const score=g.pending===n&&g.states.every(x=>x==='unknown')?'Chưa có khóa':`${g.min}${g.min!==g.max?' – '+Number(g.max.toFixed(2)):''} / ${s.ca?100:10}`
 app.innerHTML=`<section class="panel"><span class="tag">Kết quả luyện tập · ${Math.max(0,Math.round((s.finished-s.started)/1000))} giây</span>
 ${s.simulated?'<a class="link" href="demo/">← So sánh hai hồ sơ mô phỏng</a>':''}
 <h2>${e(s.name)}</h2><div class="score"  id="score">${score}</div>
 <p id="summary">${g.right} đúng · ${g.wrong} sai · ${g.blank} bỏ trống · ${g.pending} chờ xác nhận</p>
 ${s.ca?'<p>Chuyên môn = số đúng × 70 / 60. Cộng bài viết tự chấm trên 30 điểm.</p>':''}
 ${g.pending||s.ca&&s.mark===''?'<p class="hint">Khoảng điểm tạm tính bao gồm phần chưa xác nhận. Xem từng câu để tự chấm.</p>':''}
 ${topics.size?`<details><summary>Thống kê theo chủ đề</summary>${[...topics].map(([k,x])=>`<p>${e(k)} · ${x.right}/${x.n} đúng${x.pending?' · '+x.pending+' chờ chấm':''}</p>`).join('')}</details>`:''}
 <div class="actions"><button id="download" class="primary">Tải kết quả ↓</button>${s.receipt?'':'<button id="retry">Làm lại</button>'}${bank?'<button id="new">Tạo đề khác</button>':''}<button id="reset">Về trang đầu</button></div><div id="syncBtn"></div>
 ${s.paper&&!s.receipt&&g.pending===n?`<details><summary>Bổ sung khóa đáp án</summary>${keyBox}<button id="apply">Chấm lại</button>${alertBox}</details>`:''}</section>
 ${s.essay?`<section class="panel"><h3>Nghị luận xã hội</h3><details><summary>Xem bài viết, hướng dẫn và tiêu chí</summary><div class="context">${e(s.essay.prompt)}</div><div class="text">${e(s.body||'Chưa viết bài')}</div><div class="context">${e(s.essay.guide)}</div>${s.essay.rubric.map(r=>`<p><b>${e(r[0])} · ${e(r[1])} điểm</b> ${e(r[2])}</p>`).join('')}</details><label>Điểm tự chấm (0–30)<input id="mark" type="number" min="0" max="30" step=".01" value="${e(s.mark)}"></label><button id="markBtn">Cập nhật điểm</button></section>`:''}
 <section class="panel" id="insights"></section>
 <section class="panel"><div id="viewer"></div><div id="review"></div></section>`
 if(s.paper&&!s.receipt)pages.show($('#viewer'))
 $('#reset').onclick=leaveBank
 if($('#retry'))$('#retry').onclick=()=>start(s.items,s.deadline?(s.deadline-s.started)/60000:0,s.essay,s.paper,s.baseline||null,s.name)
 if($('#new'))$('#new').onclick=()=>{original=null;s=null;cloud.detach();configure()}
 if($('#apply')){
  bindKey()
  $('#apply').onclick=()=>{try{
   const a=keys($('#answerkey').value,n)
   if(!a.length||a.some((k,i)=>'ABCDEF'.indexOf(k)>=s.items[i].opts.length))throw Error('Kiểm tra phạm vi đáp án.')
   s.items.forEach((q,i)=>q.key=a[i]);filter='all';results()
  }catch(x){error(x)}}
 }
 if($('#markBtn'))$('#markBtn').onclick=()=>{
  const el=$('#mark');el.required=true;if(!el.reportValidity())return
  s.mark=Number(el.value);cloud.changed(s,true);results();top()
 }
 $('#download').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify({exam:s.name,score,grade:g,focus:analyze(s,g),comparison:compare(s,g),baseline:s.baseline,items:s.items.map((q,i)=>({...q,response:s.answers[i],confidence:confidenceAt(s,i),status:g.states[i],self:s.manual[i]})),essay:s.body,essayScore:s.mark},null,2)],{type:'application/json'}))
  a.download='ExamLab-'+s.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 renderInsights($('#insights'),s,g,practice,i=>{
  filter='all';pos=i;review()
  $('#review').scrollIntoView({block:'center'})
 },original?backToOriginal:null)
 cloud.attach(s)
 function review(){
  const list=g.states.map((v,i)=>i).filter(i=>filter==='all'||g.states[i]===filter)
  if(!list.includes(pos))pos=list[0]??0
  const q=s.items[pos],st=g.states[pos],answer=s.answers[pos],at=list.indexOf(pos)
  const desc=v=>v&&q.opts.length&&!s.paper?v+'. '+q.opts['ABCDEF'.indexOf(v)]:v||'—'
  $('#review').innerHTML=`<label>Xem lại<select id="filter">${Object.entries({all:'Tất cả',...titles}).map(([k,v])=>`<option value="${k}" ${filter===k?'selected':''}>${v} (${k==='all'?n:g.states.filter(z=>z===k).length})</option>`).join('')}</select></label>
  ${!list.length?'<p>Không có câu trong nhóm này.</p>':`<div class="row"><button id="rprev" ${at===0?'disabled':''}>← Trước</button><span class="pill ${st}">${pos+1} · ${titles[st]}</span><button id="rnext" ${at===list.length-1?'disabled':''}>Tiếp →</button></div>
  ${q.ctx?`<div class="context">${e(q.ctx)}</div>`:''}<h3 class="stack">${e(q.title)}</h3><p>Bạn chọn · ${e(desc(answer))}${confidenceAt(s,pos)?' · '+levels[confidenceAt(s,pos)]:''}</p><p><b>Đáp án · ${e(desc(q.key))}</b></p><div class="context">${e(q.why||'Không có giải thích kèm theo.')}</div>
  ${!q.opts.length&&q.key&&norm(answer)&&norm(answer)!==norm(q.key)?'<p>Đánh giá cách diễn đạt khác đáp án mẫu</p><div class="actions"><button id="correct">Chấp nhận đúng</button><button id="incorrect">Đánh dấu sai</button></div>':''}`}`
  $('#filter').onchange=ev=>{filter=ev.target.value;review()}
  if(!list.length)return
  $('#rprev').onclick=()=>{pos=list[at-1];review()}
  $('#rnext').onclick=()=>{pos=list[at+1];review()}
  if($('#correct'))for(const id of ['correct','incorrect'])$('#'+id).onclick=()=>{s.manual[pos]=id==='correct';cloud.changed(s,true);results()}
 }
 review()
}
const sample=new URL(location.href).searchParams.get('example')
home()
if(['A','B','bank','shuffle'].includes(sample)){
 const demoButton=$('#demo')
 loading=true
 app.inert=true
 example(sample).then(data=>{
  if(!demoButton.isConnected)return
  if(sample==='bank'||sample==='shuffle'){
   bank=data;name=sample==='shuffle'?'Mẫu 24 mã đề · Đáp án bị đảo':'Mẫu kiểm tra ngân hàng'
   configure()
   if(sample==='shuffle'){
    const intro=document.createElement('div')
    intro.className='shuffle-intro'
    intro.innerHTML='<b>Cùng ghi B, nhưng B có luôn là 6?</b><p>Ở câu 1, cả 24 mã đề đều ghi B dù đã đảo các lựa chọn. Chọn <b>Kiểm tra và sửa đáp án</b> rồi chọn <b>6</b>. Kiểm tra 18 thay đổi trước khi áp dụng.</p><a href="demo/24-ma-de.csv" download>Tải CSV gốc để đối chiếu ↓</a>'
    $('#audit').before(intro)
   }
  }
  else{s=data;name=s.name;results()}
 }).catch(()=>error('Không thể đọc tình huống mẫu. Hãy tải lại.')).finally(()=>{app.inert=false;loading=false})
}
function canSignIn(){
 if(loading||running()){
  popup('<h2>Giữ bài hiện tại</h2><p>Hãy đợi tệp đọc xong hoặc nộp bài trước khi đăng nhập. Đăng nhập sẽ chuyển trang trong tab này.</p>')
  return false
 }
 return !(bank||s||$('#paste')?.value||$('#answerkey')||$('#file')?.files.length) ||
  confirm('Đăng nhập sẽ rời trang và xóa bài khách chưa lưu. Hãy tải kết quả trước nếu cần. Tiếp tục?')
}
cloud.init({canSignIn,refresh:()=>{cloud.dashboard();if(s)cloud.attach(s);else if(bank)cloud.bank(bank,edits?.diff.length?'Bản sửa · '+name:name)},popup,close:()=>dlg.close(),busy:running,mayLeave:()=>!unsaved()||confirm('Mở bản khác hoặc đăng xuất sẽ đóng ngân hàng đang sửa. Bạn đã giữ bản cần dùng chưa?'),home,restore:(kind,data,title)=>{
 home();name=title
 if(kind==='bank'){bank=data;configure()}
 else{s=data;cloud.resume(s);if(s.finished){filter='all';results()}else run()}
}})
