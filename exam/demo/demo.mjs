import {example,profile} from '../examples.mjs'
import {grade} from '../core.mjs'
import {analyze,selectRound} from '../focus.mjs'
import {editor,plan,cleanPool} from '../repair.mjs'
import {audit} from '../audit.mjs'
import {escapeText as e} from '../insights.mjs'
const en=new URLSearchParams(location.search).get('lang')==='en'
const t=(vi,eng)=>en?eng:vi
const $=s=>document.querySelector(s)
const main=$('#case')
if(en){
 document.documentElement.lang='en'
 document.title='ExamLab · Same score, different review'
 $('#open').textContent='Try app (VI) →'
 $('#lang').textContent='VI'
 $('#lang').href='?lang=vi'
}

const label={
 trap:t('Chắc nhưng sai','Confident error'),wrong:t('Sai khác','Other error'),
 fragile:t('Đoán đúng','Correct guess'),solid:t('Chắc và đúng','Confident and correct')
}
const englishAnswers=[
 ['8','8'],['Yes','No'],['Optional','Optional'],['32','32'],['4','5'],
 ['Lưu bản nháp','Lưu bản nháp'],['0.08','0.08'],['Yes','Insufficient evidence'],
 ['Decrease','Decrease'],['70','60'],['Thursday','Thursday'],['Backup','Backup']
]
const prompts=[
 'Find the median of 2, 5, 8, 10 and 12.', 'Do 12 page views guarantee 12 distinct visitors?',
 'Which English word means “tùy chọn”?', '36 samples, 4 damaged. How many remain?',
 'Every 15 minutes from 8 to 9, including both ends. How many readings?',
 'Translate “Save as draft” into Vietnamese.', 'Which number is the smallest?',
 'All approved records have codes. Does a code prove approval?', 'Which word means the opposite of increase?',
 'What is 25% of 240?', 'Yesterday was Monday. What day is tomorrow?', 'Which English word refers to a copy kept for recovery?'
]
function render(a,bank){
 const profiles=[a,profile(a.items,'B')].map((s,i)=>{
  const {groups}=analyze(s)
  const queue=selectRound(s,['trap','wrong','fragile'])
  const types=s.items.map((_,idx)=>queue.find(r=>r.index===idx)?.reason??'solid')
  return {s,groups,queue,types,name:i?'Minh':'An',key:i?'B':'A'}
 })
 const check=audit(bank.items)
 main.innerHTML=`
 <div class="intro"><span class="tag">${t('Tình huống mô phỏng · 2 người học','Interactive demo · 2 simulated learners')}</span>
 <h1>${t('Cùng đúng 8/12 câu.','Both scored 8/12.')} <em>${t('Ôn gì trước?','What to review?')}</em></h1>
 <p>${t('An và Minh chọn giống nhau ở cả 12 câu. Trước khi nộp, mỗi người cho biết mình chắc đến đâu. Chọn một số để so sánh.','An and Minh gave the same 12 answers. They rated their confidence before seeing the key. Pick a question to compare their priorities.')}</p></div>
 <div class="legend">${Object.entries(label).map(([k,v])=>`<span class="${k}">${v}</span>`).join('')}</div>
 <div class="duo">${profiles.map(({s,groups,queue,types,name,key})=>`<section class="panel learner">
 <div class="row"><h2>${name}</h2><strong>${grade(s).right}/12</strong></div>
 <div class="cells">${types.map((k,i)=>`<button class="${k}" data-q="${i}" aria-label="${name} · ${i+1} · ${label[k]}">${i+1}</button>`).join('')}</div>
 <p>${groups.trap.length} ${t('câu chắc nhưng sai','confident errors')} · ${groups.fragile.length} ${t('câu đoán đúng',groups.fragile.length===1?'correct guess':'correct guesses')}</p>
 <div class="order"><b>${t('Ôn trước','First up')}</b>${queue.map(r=>`<span>${r.index+1}</span>`).join('')}</div>
 <a class="button" href="../?example=${key}">${t('Xem bài của '+name,'View '+name+'’s report (VI)')} →</a></section>`).join('')}</div>
 <section class="panel detail" aria-live="polite"></section>
 <p class="hint">${t('Thứ tự ưu tiên thay đổi theo độ tự tin. Điểm chỉ phụ thuộc vào đáp án. Luyện lại đúng ngay chưa chứng minh bạn ghi nhớ lâu dài.','Confidence changes the review order. Only the answers determine the score. Immediate retests cannot establish long-term retention.')}</p>
 <section class="panel quality"><span class="tag">${t('Một bước trước khi chấm','Before grading')}</span>
 <h2>${t('Hai mã đề cùng khóa B. Có gì sai?','Two answer keys say B. What went wrong?')}</h2>
 <p>${t('Tìm trung vị của 2, 6 và 7. Đối chiếu theo nội dung cho thấy hai khóa B chỉ đến hai số khác nhau.','Find the median of 2, 6 and 7. Matching by answer text reveals that the two B keys point to different values.')}</p>
 <div id="keyCase" aria-live="polite"></div>
 <div class="actions"><button id="mapKey" class="primary"></button><a class="button" href="../?example=bank">${t('Sửa trên đề mẫu','Open editor (VI)')} →</a><a href="audit.csv" download>${t('Tải CSV mẫu','Download CSV')} ↓</a></div>
 <div class="challenge"><h3>${t('Thử với 24 mã đề','Try all 24 permutations')}</h3>
 <p>${t('Chọn 6 cho câu 1 ở 24 mã đề. Xem trước 18 thay đổi, giữ nguyên 102 dòng còn lại rồi thử hoàn tác.','Select 6 for question 1 across 24 papers. Preview 18 changed keys and 102 untouched rows. Undo the batch or export the corrected workbook.')}</p>
 <a href="../?example=shuffle">${t('Mở ngân hàng 120 câu','Open 120-row sample (VI)')} →</a></div></section>
 <div class="row evidence"><p>${t('Dữ liệu mô phỏng · Không cần đăng nhập','Synthetic data · No account required')}</p><a href="https://github.com/DeenV0/DeenV0.github.io/blob/main/exam/RESEARCH.md">${t('Thiết kế và kiểm thử','Design and evaluation')} ↗</a></div>`
 const copy=editor(bank.items)
 const sample=check.conflicts[0]
 const choice=bank.items[sample[0]].key
 function showBank(){
  const status=audit(copy.items)
  const available=cleanPool(copy.items).items.length
  const fixed=copy.undoable
  $('#keyCase').innerHTML=sample.map(i=>copy.items[i]).map(q=>`<div class="keyrow"><b>${t('Đề','Set')} ${e(q.paper)}</b>${q.opts.map((o,i)=>`<span class="${'ABC'[i]===q.key?'chosen':''}">${'ABC'[i]} · ${e(o)}</span>`).join('')}</div>`).join('')+
   `<p>${status.conflicts.length} ${t('nhóm mâu thuẫn',status.conflicts.length===1?'conflicting group':'conflicting groups')} · ${status.duplicates.length} ${t('nhóm trùng',status.duplicates.length===1?'duplicate group':'duplicate groups')} · ${status.missing.length} ${t('câu thiếu khóa','missing key')}</p>
   <p class="note">${fixed?t('Đề 01 giữ B, đề 02 đổi từ B sang C. Cả hai đều chỉ đến 6. ','Set 01 keeps B. Set 02 changes from B to C. Both now point to 6. '):''}<strong>${available}/${copy.items.length} ${t('câu dùng được khi lọc trùng, thiếu và mâu thuẫn.','eligible after filtering conflicts, missing keys and repeats.')}</strong></p>`
  $('#mapKey').textContent=fixed?t('↶ Hoàn tác','↶ Undo'):t('Chọn 6 cho cả hai đề','Use 6 in both sets')
 }
 $('#mapKey').onclick=()=>{
  if(copy.undoable)copy.undo()
  else copy.apply(plan(copy.items,sample[0],choice,true))
  showBank()
 }
 showBank()
 function highlight(i){
  for(const btn of main.querySelectorAll('[data-q]'))btn.setAttribute('aria-pressed',String(+btn.dataset.q===i))
  const q=a.items[i]
  const answer=value=>q.opts.length?q.opts['ABCDEF'.indexOf(value)]:value
  const [given,correct]=en?englishAnswers[i]:[answer(a.answers[i]),answer(q.key)]
  $('.detail').innerHTML=`<span class="tag">${t('Câu','Question')} ${i+1}</span><h3>${e(en?prompts[i]:a.items[i].title)}</h3>
  <p>${t('Cả hai chọn','Both answered')} <strong>${e(given)}</strong> · ${t('Đáp án','Key')} <strong>${e(correct)}</strong></p>
  <div class="duo">${profiles.map(({name,queue,types})=>{
   const rank=queue.findIndex(r=>r.index===i)
   return `<div><strong>${name}</strong> · ${label[types[i]]}<br><b>${rank<0?t('Không xếp ôn','Outside the queue'):t('Ôn thứ ','Review #')+(rank+1)}</b></div>`
  }).join('')}</div>`
 }
 main.onclick=ev=>{
  const cell=ev.target.closest('[data-q]')
  if(!cell)return
  highlight(+cell.dataset.q)
  const detail=$('.detail')
  if(ev.detail>0 && detail.getBoundingClientRect().bottom>innerHeight)detail.scrollIntoView({block:'nearest'})
 }
 highlight(1)
}
Promise.all([example('A'),example('bank')]).then(data=>render(...data)).catch(()=>{
 main.textContent=t('Không tải được mẫu. Hãy tải lại trang.','Could not load the examples. Please refresh.')
})
