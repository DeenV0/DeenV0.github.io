import {audit} from './audit.mjs'
import {analyze,compare,confidenceAt,levels,reasons,selectRound} from './focus.mjs'
import {norm} from './core.mjs'

export const escapeText=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')

// No item is mutated or automatically removed, even for a contradictory key.
export function renderAudit(root,items,open){
 const {conflicts,duplicates,missing}=audit(items)
 const suspect=new Set(conflicts.flat().map(i=>items[i].id))
 const issues=conflicts.length+duplicates.length+missing.length
 root.className='bank-audit'+(conflicts.length?' attention':'')
 root.innerHTML=`<span class="tag">Kiểm tra toàn ngân hàng</span>
 <strong>${issues?`${conflicts.length} nhóm khác đáp án · ${duplicates.length} nhóm trùng · ${missing.length} câu thiếu khóa`:'Không phát hiện câu trùng hoặc thiếu khóa'}</strong>
 <p class="hint">So sánh câu hỏi, ngữ liệu và nội dung lựa chọn kể cả khi đảo thứ tự. Công cụ không xác minh kiến thức trong đề.</p>
 ${issues?'<div class="audit-groups"></div><button type="button" class="link" id="auditExport">Tải danh sách cần kiểm tra ↓</button>':''}`
 const report=[]
 function add(label,groups){
  if(!groups.length)return
  const detail=document.createElement('details')
  detail.innerHTML='<summary>'+label+' ('+groups.length+')</summary>'
  const list=document.createElement('div')
  list.className='audit-list'
  for(const indices of groups){
   const item=items[indices[0]]
   const lines=indices.map(i=>{
    const q=items[i]
    const key=q.key&&q.opts.length?q.key+' · '+q.opts['ABCDEF'.indexOf(q.key)]:q.key||'Chưa có khóa'
    return 'Đề '+q.paper+' · Câu '+q.no+' → '+key
   })
   const record=[item.title,item.ctx,...lines].filter(Boolean).join('\n')
   report.push(label+'\n'+record)
   const entry=document.createElement('p')
   entry.textContent=record
   if(open){
    const edit=document.createElement('button')
    edit.textContent='Đối chiếu và sửa'
    edit.onclick=()=>open(indices[0])
    entry.append(edit)
   }
   list.append(entry)
  }
  detail.append(list)
  root.querySelector('.audit-groups').append(detail)
 }
 add('Cùng câu, khác đáp án',conflicts)
 add('Câu trùng nội dung',duplicates)
 add('Chưa có khóa',missing.map(i=>[i]))
 if(issues)root.querySelector('#auditExport').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['ExamLab · Báo cáo có chứa đáp án. Giữ tệp riêng tư.\n\n',report.join('\n\n')],{type:'text/plain;charset=utf-8'}))
  a.download='ExamLab-kiem-tra.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 return suspect
}

export function confidenceControls(root,s,i,onChange){
 const current=()=>confidenceAt(s,i)
 root.innerHTML=`<div role="group" aria-label="Độ chắc chắn" class="confidence">
 <div><b>Bạn chắc đến đâu?</b> <small>Tùy chọn · Không tính điểm</small></div>
 <div class="level-options">${Object.entries(levels).map(([k,v])=>`<button type="button" data-level="${k}">${v}</button>`).join('')}</div></div>`
 const buttons=[...root.querySelectorAll('[data-level]')]
 function refresh(){
  for(const button of buttons){
   button.disabled=!norm(s.answers[i])
   button.setAttribute('aria-pressed',String(current()===button.dataset.level))
  }
 }
 for(const button of buttons)button.onclick=()=>{
  s.confidence??=[]
  s.confidence[i]=current()===button.dataset.level?null:button.dataset.level
  refresh();onChange()
 }
 refresh()
 return refresh
}

export function renderInsights(root,s,g,begin,inspect,back){
 const {groups,rated,bands,answered,pending}=analyze(s,g)
 const delta=compare(s,g)
 const available=Object.keys(groups).filter(k=>groups[k].length)
 const uncertain=groups.fragile.length
 const selected=new Set(available.filter(k=>k!=='blank'))
 if(!selected.size&&groups.blank.length)selected.add('blank')
 const heading=s.receipt?'Độ chắc chắn khi trả lời':groups.trap.length?'Ôn trước những câu bạn tưởng đã chắc':uncertain?'Kiểm tra lại những câu đúng khi còn phân vân':available.length?'Chọn câu cần luyện lại':pending?'Hoàn tất chấm điểm để xem gợi ý':'Bạn đã trả lời đúng tất cả các câu có khóa'
 const stats=Object.entries(bands).filter(([,b])=>b.total).map(([k,b])=>`<div class="band"><span>${levels[k]}</span><span class="track"><span style="width:${100*b.right/b.total}%"></span></span><b>${b.right}/${b.total} đúng</b></div>`).join('')
 root.innerHTML=`${delta?`<div class="comparison"><span class="tag">So với lượt trước · Cùng ${delta.count} câu đã chấm</span>
 ${delta.count?`<h2>${delta.before}/${delta.count} → ${delta.after}/${delta.count} câu đúng</h2>
 <p>Sửa đúng ${delta.corrected} câu sai · Làm đúng ${delta.filled} câu từng bỏ trống · ${delta.lost} câu từng đúng nay sai hoặc bỏ trống.</p>`:''}
 <p class="hint">${delta.pending?delta.pending+' câu chờ chấm chưa được so sánh. ':''}Kết quả luyện lại tức thời chưa cho biết bạn sẽ nhớ sau một tuần.</p>
 ${back?'<button id="prior" class="link">← Về kết quả gốc</button>':''}</div>`:''}
 <div class="focus-head"><span class="tag">Gợi ý ôn tập</span><h2>${heading}</h2></div>
 ${rated?`<div class="bands">${stats}</div><p class="hint">Bạn đã đánh giá độ chắc chắn cho ${rated}/${answered} câu đã trả lời và chấm xong.</p>`:'<p class="hint">Lần sau, chọn mức tự tin sau mỗi đáp án để nhận diện cả những câu đoán đúng.</p>'}
 ${pending?`<p class="hint">${pending} câu thiếu khóa hoặc chờ tự chấm chưa được đưa vào bài ôn.</p>`:''}
 ${s.receipt?'<p class="hint">Kết quả đề giấy không kèm bản gốc. Hãy mở lại tệp để luyện thêm.</p>':available.length?`<div class="lanes">${available.map(k=>`<label class="lane ${k}"><input type="checkbox" data-group="${k}" ${selected.has(k)?'checked':''}><span>${reasons[k]}</span><b>${groups[k].length}</b></label>`).join('')}</div>
 <div class="actions focus-actions"><button class="primary" id="practice">Luyện lại</button>
 <select id="limit" aria-label="Số câu luyện lại"><option value="5">Tối đa 5 câu</option><option value="10">Tối đa 10 câu</option><option value="all">Tất cả câu đã chọn</option></select></div>
 <p class="hint" id="focus-note"></p><div class="plan" aria-live="polite"></div>`:''}`
 if(back&&delta)root.querySelector('#prior').onclick=back
 if(!available.length||s.receipt)return
 const button=root.querySelector('#practice'),limit=root.querySelector('#limit'),plan=root.querySelector('.plan')
 let round=[]
 function update(){
  round=selectRound(s,[...selected],limit.value==='all'?Infinity:Number(limit.value))
  const n=round.length
  button.textContent=n?'Luyện lại '+n+' câu →':'Chọn nhóm cần ôn'
  button.disabled=n===0
  root.querySelector('#focus-note').textContent='Ưu tiên câu sai dù chắc, rồi đến câu sai khác, câu đúng chưa chắc và câu trống. Chọn số câu bên dưới để xem lời giải.'+(s.ca?' Bài ôn chấm riêng trên 10, không gồm bài viết.':'')
  plan.innerHTML=round.map(r=>`<button data-inspect="${r.index}">Câu ${r.index+1} · ${reasons[r.reason]}</button>`).join('')
 }
 plan.onclick=ev=>{
  const b=ev.target.closest('[data-inspect]')
  if(b)inspect(Number(b.dataset.inspect))
 }
 root.querySelectorAll('[data-group]').forEach(box=>box.onchange=()=>{
  if(box.checked)selected.add(box.dataset.group)
  else selected.delete(box.dataset.group)
  update()
 })
 limit.onchange=update
 button.onclick=()=>{if(round.length)begin(round)}
 update()
}
