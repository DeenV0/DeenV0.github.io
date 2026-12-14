import {audit} from './audit.mjs'
import {norm} from './core.mjs'
import {canLink,groupIndex,keyText,plan} from './repair.mjs'
import {escapeText as e} from './insights.mjs'

const ref=q=>'Đề '+q.paper+' · Câu '+q.no
const tools=()=>'<button data-undo>↶ Hoàn tác</button><button data-redo>↷ Làm lại</button>'
const download='<button data-excel>Tải Excel ↓</button>'
const note='Bản Excel mới gồm các trường ExamLab đã đọc và đáp án. Không sao chép định dạng hoặc cột ngoài mẫu. Tệp gốc giữ nguyên.'
function draftLines(items,indices,changes){
 const byIndex=new Map(changes.map(c=>[c.i,c]))
 return indices.map(i=>{
  const q=items[i],c=byIndex.get(i)
  return `<div class="key-delta ${c?'changed':''}"><b>${e(ref(q))}</b><span>${c?`<del>${e(keyText(q,c.from))}</del> → <strong>${e(keyText(q,c.to))}</strong>`:`${e(keyText(q))} <small>· Giữ nguyên</small>`}</span></div>`
 }).join('')
}

// The dialog only stages a proposal. Only the explicit apply action reaches the bank.
export function repairUI(root,bank,history,changed,exported){
 const dialog=document.createElement('dialog')
 dialog.className='repair-dialog'
 dialog.setAttribute('aria-labelledby','repairTitle')
 const find=sel=>dialog.querySelector(sel)
 const groups=groupIndex(history.items)
 let current=0,scope='issues',query='',proposal=[],linked=false,bulk=false
 let last='',report,remaining,dirty
 const at=i=>history.items[i]
 const countText=()=>dirty.length?'Đã đổi '+dirty.length+' đáp án so với bản nhập':'Giữ nguyên bản nhập'
 function refresh(){
  report=audit(history.items)
  const conflicts=report.conflicts.flat()
  remaining=[...new Set([...conflicts,...report.missing])]
  dirty=history.diff
 }
 function bar(box){
  for(const [selector,method,enabled] of [['[data-undo]','undo',history.undoable],['[data-redo]','redo',history.redoable]]){
   const b=box.querySelector(selector)
   if(!b)continue
   b.disabled=!enabled
   b.onclick=()=>{
    history[method]()
    finish(method==='undo'?'Đã hoàn tác lượt vừa sửa.':'Đã áp dụng lại lượt sửa.',false)
   }
  }
  const btn=box.querySelector('[data-excel]')
  if(!btn)return
  btn.onclick=async()=>{
   const snapshot=history.items,diff=history.diff
   const message=box.querySelector('.xlsx-state')
   btn.disabled=true;message.textContent='Đang kiểm tra khả năng nhập lại…'
   try{
    const {checkedWorkbook}=await import('./export-bank.mjs')
    const blob=await checkedWorkbook({...bank,items:snapshot},diff)
    if(history.items!==snapshot||!btn.isConnected)throw Error('Đáp án vừa thay đổi. Hãy tải lại bản mới.')
    const a=document.createElement('a')
    a.download='ExamLab-ngan-hang'+(diff.length?'-da-sua':'')+'.xlsx'
    a.href=URL.createObjectURL(blob);a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),10000)
    message.textContent='Đã kiểm tra lại '+snapshot.length+' câu.'+(diff.length?' Xem trang “Thay đổi” trong tệp.':'')+' Tệp có chứa đáp án.'
    exported(snapshot)
   }catch(err){
    message.textContent=err.message?.length>15?err.message:'Chưa thể tạo tệp Excel khớp với dữ liệu.'
   }finally{btn.disabled=false}
  }
 }
 function toolbar(){
  root.innerHTML=`<div class="repair-actions"><button id="editKeys" class="${remaining.length?'primary':''}">${remaining.length?'Kiểm tra và sửa đáp án':'Sửa đáp án'}</button>${download}${history.undoable||history.redoable?tools():''}</div>
   ${last||dirty.length?`<p role="status" class="repair-notice">${e(last)} ${countText()}.</p>`:''}
   <p class="hint">${note}</p><p role="status" class="xlsx-state"></p>`
  root.append(dialog)
  root.querySelector('#editKeys').onclick=()=>open()
  bar(root)
 }
 function finish(msg,advance){
  last=msg
  refresh()
  changed(history.items)
  // Keep an open modal in the top layer when the toolbar is refreshed.
  if(dialog.open){
   const isBulk=bulk
   bulk=false
   if(isBulk){dialog.close();return}
   if(advance&&scope==='issues'&&!remaining.includes(current))current=remaining[0]??current
   screen()
  }else toolbar()
 }
 function open(index){
  refresh()
  current=index??remaining[0]??0
  scope=remaining.length&&remaining.includes(current)?'issues':'all'
  query='';bulk=false
  screen()
  dialog.showModal()
 }
 function frame(){
  dialog.innerHTML=`<div class="repair-head row"><div><span class="tag">Bản làm việc · Không ghi đè tệp</span><h2 id="repairTitle">Sửa đáp án</h2></div><button id="repairDone">Đóng</button></div>
  <div class="repair-body">
   <div class="repair-actions" ${!history.undoable&&!history.redoable?'hidden':''}>${tools()} ${download}</div>
   <p class="xlsx-state" role="status"></p>
   ${last||dirty.length?'<p class="repair-notice" role="status">'+e(last)+' '+countText()+'.</p>':''}
   <div id="workspace"></div>
   <div class="repair-error" role="alert"></div>
  </div>`
  find('#repairDone').onclick=()=>dialog.close()
  bar(dialog)
  dialog.scrollTop=0
 }
 function screen(){
  frame()
  if(scope==='issues'&&!remaining.length){
   find('#workspace').innerHTML=`<div class="repair-done"><span class="tag">✓ Đã rà soát</span><h3>Không còn khóa thiếu hoặc mâu thuẫn</h3><p>${report.duplicates.length?'Còn '+report.duplicates.length+' nhóm trùng. Khi trộn, bạn có thể lọc để mỗi câu chỉ xuất hiện một lần. ':''}Hãy kiểm tra lại nội dung đáp án trước khi dùng.</p>
   <button id="browseAll">Xem tất cả câu</button></div>
   ${dirty.length?'<h3>Thay đổi so với bản nhập</h3><div class="delta-list">'+draftLines(history.items,dirty.map(c=>c.i),dirty)+'</div>':''}
   <p class="hint">${note}</p>`
   find('#browseAll').onclick=()=>{scope='all';screen()}
   find('#repairDone').focus()
   return
  }
  find('#workspace').innerHTML=`<div class="repair-filter">
  <select id="keyFilter" aria-label="Lọc câu cần sửa">${[['issues','Cần kiểm tra',remaining.length],['missing','Thiếu khóa',report.missing.length],['all','Tất cả câu',history.items.length]].map(([k,v,n])=>`<option value="${k}" ${k===scope?'selected':''}>${v} (${n})</option>`).join('')}</select>
  <input type="search" id="keySearch" aria-label="Tìm câu hỏi" placeholder="Tìm câu hỏi, mã đề hoặc ID" value="${e(query)}"></div>
  <div id="keyWork"></div>`
  find('#keyFilter').onchange=ev=>{scope=ev.target.value;renderQuestion()}
  find('#keySearch').oninput=ev=>{query=ev.target.value;renderQuestion()}
  renderQuestion()
  if(dialog.open)find('#keyRow')?.focus({preventScroll:true})
 }
 function renderQuestion(){
  const work=find('#keyWork')
  find('[data-excel]').disabled=false
  const base=scope==='all'?Array.from(history.items.keys()):scope==='missing'?report.missing:remaining
  const term=norm(query)
  const list=term?base.filter(i=>norm([ref(at(i)),at(i).id,at(i).title,at(i).topic].join(' ')).includes(term)):base
  if(!list.length){
   work.innerHTML='<p class="note">Không có câu phù hợp. Hãy đổi bộ lọc hoặc từ khóa.</p>'
   return
  }
  if(!list.includes(current))current=list[0]
  const pos=list.indexOf(current),q=at(current),indices=groups[current]
  const several=indices.length>1
  linked=several&&canLink(q)
  const label=i=>ref(at(i))+' · '+at(i).title.slice(0,64)
  const reason=report.conflicts.some(group=>group.includes(current))?'Khác đáp án':!q.key?'Thiếu khóa':several?'Trùng nội dung':'Đã có khóa'
  work.innerHTML=`<div class="repair-nav">
    <button id="earlier" aria-label="Câu trước" ${pos?'':'disabled'}>←</button>
    <select id="keyRow" aria-label="Chọn câu">${list.map((i,j)=>`<option value="${i}" ${i===current?'selected':''}>${j+1}/${list.length} · ${e(label(i))}</option>`).join('')}</select>
    <button id="later" aria-label="Câu sau" ${pos===list.length-1?'disabled':''}>→</button>
   </div>
   <div class="repair-split">
   <section><span class="tag">${e(ref(q))} · ${reason}</span>
   ${q.ctx?'<details><summary>Đọc ngữ liệu</summary><div class="context">'+e(q.ctx)+'</div></details>':''}
   <h3 class="key-question">${e(q.title)}</h3>
   <p class="hint">Đáp án hiện tại <b>${e(keyText(q))}</b></p>
   ${q.why?'<details><summary>Xem giải thích gốc</summary><div class="context">'+e(q.why)+'</div></details>':''}
   ${q.opts.length?`<div class="key-options" role="group" aria-label="Chọn đáp án đúng">${q.opts.map((o,i)=>`<button class="${o.length>20?'long':''}" data-choice="${'ABCDEF'[i]}" aria-pressed="false"><b>${'ABCDEF'[i]}</b><span>${e(o)}</span></button>`).join('')}</div>`:'<label>Đáp án ngắn mới<input id="keyShort" maxlength="800" autocomplete="off"></label>'}
   ${linked?`<label class="link-group"><input id="linkKeys" type="checkbox" checked> Ghép theo nội dung cho cả ${indices.length} câu giống nhau</label>`:several?'<p class="hint">Chỉ sửa câu đang chọn vì đáp án ngắn hoặc có thể phụ thuộc thứ tự.</p>':''}
   </section>
   <section class="decision"><span class="tag">Xem trước thay đổi</span>
    <div class="delta-list" id="keyDelta"></div>
    <p class="hint" id="idea" aria-live="polite"></p>
    <button id="applyKey" class="primary full" disabled>Áp dụng</button>
   </section></div>`
  function move(i){current=i;renderQuestion();find('#keyRow').focus()}
  find('#keyRow').onchange=ev=>move(+ev.target.value)
  find('#earlier').onclick=()=>move(list[pos-1])
  find('#later').onclick=()=>move(list[pos+1])
  let key=''
  const preview=()=>{
   proposal=[]
   try{
    find('.repair-error').textContent=''
    if(key.trim())proposal=plan(history.items,current,key,linked)
    const n=proposal.length
    const changeIDs=new Set(proposal.map(c=>c.i))
    const display=[...changeIDs,...indices.filter(i=>!changeIDs.has(i))]
    find('#keyDelta').innerHTML=draftLines(history.items,display,proposal)
    find('#keyDelta').scrollTop=0
    find('[data-excel]').disabled=!!n
    find('#idea').textContent=!key.trim()?(q.opts.length?'Chọn nội dung đúng sau khi đối chiếu đề gốc.':'Nhập đáp án đã kiểm tra.') : !n?'Không có gì thay đổi.':(n+' câu sẽ đổi khóa. '+(proposal.some(c=>at(c.i).why)?'Lời giải cũ vẫn được giữ, hãy đối chiếu lại.':'Chỉ cập nhật khi bạn xác nhận.'))
    find('#applyKey').disabled=!n
    find('#applyKey').textContent=n?'Áp dụng cho '+n+' câu':'Áp dụng'
   }catch(x){find('.repair-error').textContent=x.message;find('#applyKey').disabled=true}
  }
  for(const b of work.querySelectorAll('[data-choice]'))b.onclick=()=>{
   key=b.dataset.choice
   for(const btn of work.querySelectorAll('[data-choice]'))btn.setAttribute('aria-pressed',String(btn===b))
   preview()
   if(proposal.length && window.matchMedia('(max-width:690px)').matches){
    find('#applyKey').scrollIntoView({block:'nearest'})
   }
  }
  if(find('#keyShort'))find('#keyShort').oninput=ev=>{key=ev.target.value;preview()}
  if(find('#linkKeys'))find('#linkKeys').onchange=ev=>{linked=ev.target.checked;preview()}
  find('#applyKey').onclick=apply
  preview()
 }
 function apply(){
  try{
   history.apply(proposal)
   const first=proposal[0]
   const msg=proposal.length===1?'Đã sửa '+ref(at(first.i))+'.':'Đã sửa '+proposal.length+' đáp án.'
   query=''
   if(scope==='missing')scope='issues'
   finish(msg,true)
  }catch(x){find('.repair-error').textContent=x.message}
 }
 function confirmFill(changes){
  bulk=true
  frame()
  proposal=changes
  find('#workspace').innerHTML=`<h3>Điền khóa vào ${changes.length} câu trống</h3>
   <p>Các đáp án đã có được giữ nguyên. Kiểm tra số câu gốc trước khi xác nhận.</p>
   <div class="delta-list">${draftLines(history.items,changes.map(c=>c.i),changes)}</div>
   <button id="applyKey" class="primary full">Áp dụng cho ${changes.length} câu</button>`
  find('#repairDone').textContent='Hủy'
  find('#applyKey').onclick=apply
  find('.repair-actions').hidden=true
  dialog.showModal()
 }
 dialog.onclose=()=>{dialog.replaceChildren();toolbar();root.querySelector('#editKeys').focus({preventScroll:true})}
 refresh()
 toolbar()
 return {open,confirmFill}
}
