// Pure functions shared by the UI and the Node tests.
function grade(a,b,failA,failB){
 const points=xs=>xs.reduce((s,x,i)=>s+x*[5,4,3,2,2,2,2][i],0)
 const A=points(a), B=points(b)
 return {A,B,result:failA?(failB?'neither':'B'):failB?'A':Math.abs(A-B)<3?'tie':A>B?'A':'B'}
}
function csv(text){
 let rows=[], row=[], field='', quote=false
 text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')+'\n'
 for(let i=0;i<text.length;i++){
  let ch=text[i]
  if(ch==='"'){
   if(quote&&text[i+1]==='"'){field+='"';i++}
   else quote=!quote
  }else if(!quote&&(ch===','||ch==='\n')){
   row.push(field.trim());field=''
   if(ch==='\n'){if(row.length>1||row[0])rows.push(row);row=[]}
  }else field+=ch
 }
 const head=rows.shift()
 if(quote||!head||!rows.length||head.includes('')||new Set(head).size!==head.length||rows.some(r=>r.length!==head.length))throw Error('CSV')
 return {head,rows}
}
function audit(text){
 const {head,rows}=csv(text), seen=new Set(),duplicates=[],missing={}
 for(let h of head)Object.defineProperty(missing,h,{value:0,writable:true,enumerable:true})
 rows.forEach((r,i)=>{
  const key=JSON.stringify(r)
  if(seen.has(key))duplicates.push(i+2)
  seen.add(key)
  r.forEach((v,j)=>{if(!v)missing[head[j]]++})
 })
 return {rows:rows.length,columns:head.length,duplicate_records:duplicates,missing}
}
function tickets(text){
 const {head,rows}=csv(text), counts=Object.create(null),seen=new Set(),times=[]
 let open=0
 for(const row of rows){
  const [id,cat,state,min]=['id','category','status','minutes'].map(k=>row[head.indexOf(k)])
  if(!id||seen.has(id)||!cat||!['open','closed'].includes(state)||min===undefined||
    (state==='closed'?!/^\d{1,8}$/.test(min):min!==''))throw Error('Ticket')
  seen.add(id);counts[cat]=(counts[cat]||0)+1
  if(state==='closed')times.push(+min);else open++
 }
 times.sort((a,b)=>a-b)
 const n=times.length
 return {total:rows.length,open,closed:n,median_minutes:n?(times[Math.floor(n/2)]+times[Math.floor((n-1)/2)])/2:null,by_category:counts}
}
if(typeof module!=='undefined')module.exports={grade,audit,tickets}
