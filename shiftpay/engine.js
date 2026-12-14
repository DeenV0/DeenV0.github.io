// Civil time in minutes. Overnight shifts belong to their start date.
const ShiftPay = (()=>{
 const minute=s=>Number(s.slice(0,2))*60+Number(s.slice(3))
 const bounds=r=>{
  const start=minute(r.start),end=minute(r.end)
  const a=Date.parse(r.date+'T00:00:00Z')/60000+start
  return [a,a+(end-start+1440)%1440]
 }
 function validate(r,others){
  const time=/^([01]\d|2[0-3]):[0-5]\d$/
  if(!/^\d{4}-\d\d-\d\d$/.test(r.date)||!Number.isFinite(Date.parse(r.date))||
    new Date(r.date).toISOString().slice(0,10)!==r.date||!time.test(r.start)||!time.test(r.end))return 'date'
  const [a,b]=bounds(r)
  if(!Number.isInteger(r.pause)||r.pause<0||r.pause>=b-a)return 'duration'
  if(others.some(s=>{const [x,y]=bounds(s);return a<y&&x<b}))return 'overlap'
 }
 function report(rows,month,settings){
  const {rate,hours,factor,paid,credited}=settings
  const limit=Math.round(hours*60)
  const days=new Map()
  let minutes=0,extra=0,expected=0
  const items=rows.filter(r=>r.date.slice(0,7)===month)
   .sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start)).map(r=>{
    const [a,b]=bounds(r),net=b-a-r.pause,used=days.get(r.date)||0
    const ot=Math.max(0,net-Math.max(0,limit-used))
    days.set(r.date,used+net)
    const pay=Math.round((net-ot+ot*factor)*rate/60)
    minutes+=net;extra+=ot;expected+=pay
    return {...r,net,ot,pay}
   })
  return {items,days,minutes,extra,expected,units:minutes/limit,
   payGap:paid==null?null:expected-paid,
   timeGap:credited==null?null:minutes-Math.round(credited*60)}
 }
 function annual(book,year,defaults){
  const months=[]
  for(let i=1;i<=12;i++){
   const key=year+'-'+String(i).padStart(2,'0')
   const config=book.months[key]||defaults
   const s=report(book.rows,key,config)
   if(s.items.length||config.paid!=null||config.credited!=null)
    months.push({key,minutes:s.minutes,extra:s.extra,days:s.days.size,expected:s.expected,paid:config.paid,credited:config.credited,gap:s.payGap,timeGap:s.timeGap})
  }
  const sum=k=>months.reduce((n,m)=>n+(m[k]??0),0)
  const recorded=months.filter(m=>m.paid!=null).length
  return {months,recorded,minutes:sum('minutes'),extra:sum('extra'),expected:sum('expected'),paid:recorded?sum('paid'):null,gap:recorded?sum('gap'):null}
 }
 return {validate,report,annual}
})()
if(typeof module!=='undefined')module.exports=ShiftPay
