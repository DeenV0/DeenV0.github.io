'use strict'
const $=s=>document.querySelector(s)
const storageKey='shiftpay-v1'
const pad=n=>String(n).padStart(2,'0')
const now=new Date(),today=[now.getFullYear(),pad(now.getMonth()+1),pad(now.getDate())].join('-')
const fresh=()=>({rows:[],months:{}})
let month=today.slice(0,7),vi=(new URLSearchParams(location.search).get('lang')||document.documentElement.lang)==='vi'
let book=fresh(),sample=null,editing=null,summary,config,stored=null,locked=false
const fixture=new URLSearchParams(location.search).get('dataset')==='v1'
if(!fixture)try{
 stored=localStorage.getItem(storageKey)
 if(stored!==null)book=LocalData.shift(JSON.parse(stored))
 if(!Array.isArray(book.rows)||!book.months)throw Error()
}catch{locked=true;book=fresh()}
const t=(en,v)=>vi?v:en
const num=n=>n.toLocaleString(vi?'vi-VN':'en-US',{maximumFractionDigits:2})
const money=n=>n===null?'—':num(n)+' ₫'
const duration=m=>m===null?'—':Math.floor(Math.abs(m)/60)+'h'+pad(Math.abs(m)%60)
const current=()=>sample||book
const defaults=()=>({rate:25000,hours:8,factor:1,paid:null,credited:null})
const el=(tag,value)=>{const e=document.createElement(tag);e.textContent=value;return e}
function save(){
 if(!fixture&&!sample&&!locked){
  try{
   if(localStorage.getItem(storageKey)!==stored)throw Error()
   const json=JSON.stringify(book)
   localStorage.setItem(storageKey,json);stored=json
  }catch{locked=true}
 }
 draw()
}
function calendar(){
 const [y,m]=month.split('-').map(Number)
 const cal=$('#calendar')
 cal.replaceChildren()
 for(const label of (vi?'T2 T3 T4 T5 T6 T7 CN':'Mo Tu We Th Fr Sa Su').split(' '))cal.append(el('small',label))
 const weekday=(new Date(y,m-1,1).getDay()+6)%7
 for(let i=0;i<weekday;i++)cal.append(el('div',''))
 for(let n=1;n<=new Date(y,m,0).getDate();n++){
  const date=month+'-'+pad(n),mins=summary.days.get(date)||0
  const btn=el('button',n)
  btn.title=date;btn.setAttribute('aria-label',date+' '+duration(mins))
  if(date===today)btn.classList.add('today')
  if(mins){
   btn.classList.add(mins>config.hours*60?'ot':'work')
   btn.append(el('span',duration(mins)))
   const bar=el('i','')
   bar.style.width=Math.min(100,100*mins/(config.hours*60))+'%'
   btn.append(bar)
  }
  btn.onclick=()=>openShift(date)
  cal.append(btn)
 }
}
const columns=()=>vi?['Ngày','Vào','Ra','Nghỉ (phút)','Thực làm','Tăng ca','Dự kiến']:['Date','In','Out','Break (min)','Net time','Overtime','Estimate']
function dataRow(r){
 return [r.date,r.start,r.end+(r.end<r.start?' +1':''),r.pause,duration(r.net),duration(r.ot),money(r.pay)]
}
function ledger(){
 $('#count').textContent=t('Shifts','Chi tiết ca')+' · '+summary.items.length
 const header=el('tr','')
 for(const val of [...columns(),''])header.append(el('th',val))
 header.lastChild.className='hidePrint'
 $('thead').replaceChildren(header)
 $('tbody').replaceChildren()
 for(const item of summary.items){
  const row=el('tr','')
  dataRow(item).forEach(v=>row.append(el('td',v)))
  const actions=el('td',''),edit=el('button',t('Edit','Sửa')),del=el('button',t('Delete','Xóa'))
  actions.className='hidePrint';del.className='danger'
  edit.onclick=()=>openShift(item.date,item)
  del.onclick=()=>{
   if(!confirm(t('Delete shift','Xóa ca')+' '+item.date+' '+item.start+'–'+item.end+'?'))return
   current().rows=current().rows.filter(s=>s.id!==item.id);save()
  }
  actions.append(edit,del);row.append(actions);$('tbody').append(row)
 }
 $('#empty').hidden=!!summary.items.length
}
function annualView(){
 const year=month.slice(0,4)
 const y=ShiftPay.annual(current(),year,defaults())
 $('#yearLabel').textContent=t('Annual review','Đối soát năm')+' · '+year
 $('#yearInfo').textContent=t('Months with payment data','Tháng có số tiền thực nhận')+' · '+y.recorded+' / '+y.months.length
 const stats=[[t('Worked','Thực làm'),duration(y.minutes)],[t('Overtime','Tăng ca'),duration(y.extra)],[t('Estimated','Dự kiến'),money(y.expected)],[t('Received','Đã nhận'),money(y.paid)],[t('Gap on recorded months','Chênh lệch tháng có thực nhận'),money(y.gap)]]
 $('#yearTotals').replaceChildren(...stats.map(([k,v])=>{const line=el('div','');line.className='line';line.append(el('span',k),el('b',v));return line}))
 const max=Math.max(1,...y.months.map(m=>m.minutes))
 $('#yearRows').replaceChildren(...y.months.map(m=>{
  const b=el('button','');b.type='button';b.className='monthCard'
  b.append(el('strong',m.key+' · '+duration(m.minutes)))
  const bar=el('progress','');bar.max=max;bar.value=m.minutes;bar.setAttribute('aria-label',duration(m.minutes));b.append(bar)
  b.append(el('span',t('Estimate','Dự kiến')+' · '+money(m.expected)))
  b.append(el('span',m.paid==null?t('Payment not entered','Chưa nhập thực nhận'):t('Gap','Chênh lệch')+' · '+money(m.gap)))
  b.onclick=()=>{month=m.key;draw();$('#period').scrollIntoView({block:'center'})}
  return b
 }))
 $('#yearExport').disabled=!y.months.length
 $('#yearExport').onclick=()=>{
  const headers=t(['Month','Days','Net minutes','OT minutes','Estimate VND','Paid VND','Gap VND','Credited hours','Minutes short'],['Tháng','Ngày làm','Phút làm','Phút tăng ca','Dự kiến','Đã nhận','Chênh lệch','Giờ ghi nhận','Phút thiếu'])
  const blob=workbook({[t('Year','Năm')]:[['ShiftPay',year,sample?t('Sample','Mẫu'):''],[t('Total minutes','Tổng phút'),y.minutes],[t('OT minutes','Phút tăng ca'),y.extra],[t('Estimated VND','Dự kiến'),y.expected],[t('Payments entered','Số tháng có thực nhận'),y.recorded],[t('Paid VND','Thực nhận'),y.paid],[t('Gap on recorded months','Chênh lệch tháng có thực nhận'),y.gap]],
   [t('Months','Các tháng')]:[headers,...y.months.map(m=>[m.key,m.days,m.minutes,m.extra,m.expected,m.paid,m.gap,m.credited,m.timeGap])]})
  const a=el('a','');a.href=URL.createObjectURL(blob);a.download='ShiftPay-'+year+(sample?'-sample':'')+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
}
function draw(){
 config=current().months[month]||defaults()
 summary=ShiftPay.report(current().rows,month,config)
 const s=summary,c=config
 document.documentElement.lang=vi?'vi':'en'
 document.querySelectorAll('[data-en]').forEach(e=>{
  e.dataset.vi??=e.textContent;e.textContent=t(e.dataset.en,e.dataset.vi)
 })
 $('#back').href=vi?'/vi/':'/?lang=en'
 $('#lang').textContent=vi?'EN':'VI'
 $('#demo').textContent=sample?t('My shifts','Ca của tôi'):t('Try sample','Xem mẫu')
 if(fixture)$('#demo').textContent=t('Back to test data','Về kho dữ liệu')
 $('#demoNote').hidden=!sample
 $('#warn').hidden=!locked||!!sample
 $('#warn').textContent=t('Changes cannot be saved. Check other tabs and storage. Export this month before reloading.','Không lưu được thay đổi. Kiểm tra tab khác và bộ nhớ. Hãy xuất tháng này trước khi tải lại.')
 $('#month').value=month
 $('#period').textContent=month+' · '+s.days.size+t(' days worked',' ngày làm việc')+' · '+s.items.length+t(' shifts',' ca')
 $('#total').textContent=money(s.expected)
 $('#hours').textContent=duration(s.minutes)
 $('#ot').textContent=duration(s.extra)
 $('#units').textContent=num(s.units)
 $('#rules').textContent=money(c.rate)+t('/hour','/giờ')+' · '+num(c.hours)+t(' h/day',' giờ/ngày')+' · '+t('OT','Tăng ca')+' ×'+num(c.factor)
 const lines=[
  [t('Regular hours','Giờ thường'),duration(s.minutes-s.extra)],
  [t('Credited hours','Giờ ghi nhận'),duration(c.credited==null?null:Math.round(c.credited*60))],
  [t('Received','Đã nhận'),money(c.paid)]]
 $('#details').replaceChildren(...lines.map(([k,v])=>{const line=el('div','');line.className='line';line.append(el('span',k),el('b',v));return line}))
 const gap=$('#gap')
 gap.replaceChildren()
 gap.className=s.payGap>0||s.timeGap>0?'short':''
 if(s.payGap!==null)gap.append(el('b',s.payGap===0?t('Pay matches','Khớp tiền công'):(s.payGap>0?t('Below estimate','Thấp hơn dự kiến'):t('Above estimate','Cao hơn dự kiến'))+' · '+money(Math.abs(s.payGap))))
 if(s.timeGap!==null)gap.append(el('div',s.timeGap===0?t('Hours match','Khớp giờ công'):(s.timeGap>0?t('Hours missing','Giờ ghi thiếu'):t('Extra hours credited','Giờ ghi dư'))+' · '+duration(s.timeGap)))
 if(!gap.childNodes.length)gap.textContent=t('Enter pay or credited hours to compare.','Nhập lương hoặc giờ đã ghi nhận để đối soát.')
 calendar();ledger();annualView()
}
function openShift(date,item){
 editing=item?.id??null
 $('#title').textContent=item?t('Edit shift','Sửa ca'):t('Add shift','Thêm ca')
 $('#date').value=date;$('#start').value=item?.start||'08:00';$('#end').value=item?.end||'16:00';$('#pause').value=item?.pause??0
 preview();$('#shift').showModal()
}
function readShift(){
 return {date:$('#date').value,start:$('#start').value,end:$('#end').value,pause:$('#pause').valueAsNumber}
}
function preview(){
 const r=readShift()
 const err=ShiftPay.validate(r,current().rows.filter(x=>x.id!==editing))
 $('#error').textContent=({overlap:t('Overlaps another shift. Check adjacent dates.','Trùng ca đã lưu. Kiểm tra cả ngày liền kề.'),duration:t('Check duration and break. Shifts must be shorter than 24 hours.','Kiểm tra giờ nghỉ và độ dài ca. Mỗi ca phải dưới 24 giờ.'),date:t('Check date and times.','Kiểm tra ngày và giờ.')})[err]||''
 $('#preview').textContent=err?'':t('Net time','Thực làm')+' · '+duration(ShiftPay.report([r],r.date.slice(0,7),config).minutes)+(r.end<r.start?t(' · Ends next day',' · Ra ngày hôm sau'):'')
 return !err
}
$('#entry').oninput=preview
$('#entry').onsubmit=e=>{
 e.preventDefault()
 if(!preview())return
 const r=readShift()
 r.id=editing??crypto.randomUUID()
 const db=current()
 db.rows=db.rows.filter(x=>x.id!==editing).concat(r)
 month=r.date.slice(0,7)
 $('#shift').close();save()
}
$('#settings').onclick=()=>{
 $('#configTitle').textContent=t('Pay settings','Mức lương')+' · '+month
 for(const k of ['rate','factor','credited','paid'])$('#'+k).value=config[k]??''
 $('#standard').value=config.hours
 $('#config').showModal()
}
$('#prefs').onsubmit=e=>{
 e.preventDefault()
 const val=k=>$('#'+k).value===''?null:$('#'+k).valueAsNumber
 current().months[month]={hours:val('standard'),rate:val('rate'),factor:val('factor'),paid:val('paid'),credited:val('credited')}
 $('#config').close();save()
}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$('#lang').onclick=()=>{vi=!vi;draw()}
$('#add').onclick=$('#first').onclick=()=>openShift(today.startsWith(month)?today:month+'-01')
$('#month').onchange=e=>{if(/^\d{4}-(0[1-9]|1[012])$/.test(e.target.value)&&e.target.validity.valid)month=e.target.value;draw()}
function move(step){
 const [y,m]=month.split('-').map(Number)
 const next=new Date(Date.UTC(y,m-1+step,1)).toISOString().slice(0,7)
 if(next>='1900-01'&&next<='2099-12')month=next
 draw()
}
$('#prev').onclick=()=>move(-1)
$('#next').onclick=()=>move(1)
let previous
$('#demo').onclick=()=>{
 if(fixture){location.assign('/data/');return}
 if(sample){sample=null;month=previous}
 else{
  previous=month;sample=fresh()
  sample.months[month]={...defaults(),paid:300000,credited:12}
  sample.rows=[['02','08:00','12:00'],['02','13:00','19:00'],['05','21:00','03:00']].map(([d,start,end],id)=>({date:month+'-'+d,id,start,end,pause:0}))
 }
 draw()
}
$('#pdf').onclick=()=>window.print()
$('#xlsx').onclick=()=>{
 const s=summary,c=config
 const totals=[
  ['ShiftPay',month,sample?t('Sample','Mẫu'):''],
  [t('VND per hour','Đồng/giờ'),c.rate],[t('Daily threshold (h)','Giờ chuẩn/ngày'),c.hours],
  [t('OT multiplier','Hệ số tăng ca'),c.factor],[t('Worked days','Ngày làm việc'),s.days.size],
  [t('Equivalent days','Công quy đổi'),s.units],[t('Total minutes','Tổng phút'),s.minutes],
  [t('Overtime minutes','Phút tăng ca'),s.extra],[t('Credited hours','Giờ ghi nhận'),c.credited],
  [t('Minutes short (+)','Phút thiếu (+)'),s.timeGap],[t('Estimated VND','Dự kiến (đồng)'),s.expected],
  [t('Paid VND','Thực nhận (đồng)'),c.paid],[t('Shortfall (+) VND','Tiền thiếu (+)'),s.payGap]]
 const shifts=[[...columns().slice(0,4),...t(['Net min','OT min','VND'],['Phút làm','Phút tăng ca','Đồng'])],
 ...s.items.map(r=>[...dataRow(r).slice(0,4),r.net,r.ot,r.pay])]
 const blob=workbook({[t('Overview','Tổng quan')]:totals,[t('Shifts','Bảng công')]:shifts})
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='ShiftPay-'+month+(sample?'-sample':'')+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}

function loadShiftFixture(data){
 if(!fixture)return
 sample=LocalData.shift(data)
 month='2024-02'
 draw()
 $('#annual').open=true
}
if(fixture){
 const script=document.createElement('script')
 script.src='/data/shiftpay/demo.js'
 script.onerror=()=>{$('main').textContent='Test data unavailable · Không tải được mẫu'}
 document.head.append(script)
}else draw()
