// Keep the v1 storage keys. Reject untrusted records before rendering or restoring.
const LocalData=(()=>{
 const check=ok=>{if(!ok)throw Error('Invalid local record')}
 const shape=(o,allowed)=>check(o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>allowed.includes(k)))
 const number=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max
 const integer=(x,min,max)=>Number.isInteger(x)&&number(x,min,max)
 const text=(s,max)=>typeof s==='string'&&s.length<=max
 const month=/^(19|20)\d\d-(0[1-9]|1[012])$/
 function shift(book){
  shape(book,['rows','months'])
  check(Array.isArray(book.rows)&&book.months&&typeof book.months==='object'&&!Array.isArray(book.months))
  const ids=new Set()
  let end=-Infinity
  for(const r of [...book.rows].sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start))){
   shape(r,['id','date','start','end','pause'])
   check(typeof r.id==='string'&&/^[\da-f-]{36}$/i.test(r.id)&&!ids.has(r.id))
   ids.add(r.id)
   check(text(r.date,10)&&month.test(r.date.slice(0,7))&&text(r.start,5)&&text(r.end,5)&&!(typeof module==='undefined'?ShiftPay:require('./shiftpay/engine')).validate(r,[]))
   const a=Date.parse(r.date+'T'+r.start+':00Z')
   check(a>=end)
   end=Date.parse(r.date+'T'+r.end+':00Z')+(r.end<r.start?86400000:0)
  }
  for(const [key,m] of Object.entries(book.months)){
   shape(m,['rate','hours','factor','paid','credited'])
   check(month.test(key)&&integer(m.rate,0,1e8)&&integer(m.hours*4,1,96)&&number(m.hours,.25,24)&&number(m.factor,1,10))
   check((m.paid===null||integer(m.paid,0,1e12))&&(m.credited===null||number(m.credited,0,768)))
  }
  return book
 }
 function lab(state){
  shape(state,['reviews','custom','current'])
  check(Array.isArray(state.custom)&&state.reviews&&typeof state.reviews==='object'&&!Array.isArray(state.reviews))
  const ids=new Set(Array.from({length:100},(_,i)=>'IT-'+String(i+1).padStart(3,'0')))
  for(const c of state.custom){
   shape(c,['id','category','prompt','A','B'])
   check(text(c.id,24)&&/^MY-\d+$/.test(c.id)&&!ids.has(c.id)&&c.category==='custom')
   check([c.prompt,c.A,c.B].every(x=>text(x,12000)&&x.trim())&&c.A!==c.B)
   ids.add(c.id)
  }
  check(ids.has(state.current))
  for(const [id,r] of Object.entries(state.reviews)){
   check(ids.has(id))
   shape(r,['scores','critical','errors','rationale','correction','updated','done','preference','blind','evidence','language'])
   check(r.blind===undefined||['AB','BA'].includes(r.blind))
   check(r.language===undefined||['vi','en','mixed','other'].includes(r.language))
   if(r.evidence){
    shape(r.evidence,['A','B'])
    for(const e of Object.values(r.evidence)){
     shape(e,['claim','source','finding'])
     check(text(e.claim,800)&&text(e.source,800)&&['unchecked','supported','unsupported','contradicted','fabricated'].includes(e.finding))
    }
   }
   check(text(r.rationale,4000)&&text(r.correction,4000))
   check(r.done===undefined||typeof r.done==='boolean')
   check(r.preference===undefined||['A','B','tie','neither'].includes(r.preference))
   if(r.done||r.updated!==undefined)check(text(r.updated,32)&&Number.isFinite(Date.parse(r.updated)))
   for(const field of [r.scores,r.critical,r.errors])shape(field,['A','B'])
   for(const side of ['A','B']){
    const a=r.scores[side],e=r.errors[side]
    check(Array.isArray(a)&&a.length===7&&a.every(v=>integer(v,r.done?1:0,5)))
    check(typeof r.critical[side]==='boolean'&&Array.isArray(e)&&e.length<=8&&e.every(v=>['fact','instruction','reasoning','relevance','omission','wording','safety','citation'].includes(v)))
    if(r.done&&r.critical[side])check(e.length)
   }
   if(r.done)check(r.rationale.trim()&&r.preference===(typeof module==='undefined'?evaluate:require('./lab/logic').evaluate)(r).preference)
  }
  return state
 }
 return {lab,shift}
})()
if(typeof module!=='undefined')module.exports=LocalData
