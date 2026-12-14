export const norm=s=>String(s??'').normalize('NFC').trim().toLowerCase().replace(/\s+/g,' ')
const slug=s=>norm(s).normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d')
const fields={
 id:'id|ma cau|question id',paper:'de|ma de|paper|exam',no:'cau|stt|no|number',kind:'dang|type',ctx:'ngu lieu dung chung|ngu lieu|context',title:'cau hoi|noi dung cau hoi|noi dung|question|stem|prompt',
 key:'khoa|dap an|dap an dung|answer|correct answer|answer key|key',full:'dap an day du|full answer',
 why:'giai thich|explanation',topic:'chu de|topic|mon',level:'muc do|level|do kho'
}
for(const x of 'abcdef')fields[x]=x+'|phuong an '+x+'|option '+x+'|dap an '+x
const alias=new Map(Object.entries(fields).flatMap(([k,v])=>v.split('|').map(s=>[s,k])))
export function header(rows){
 for(let i=0;i<Math.min(rows.length,20);i++){
  const cols=rows[i].map(x=>alias.get(slug(x)))
  if(cols.includes('title')&&(cols.includes('a')||cols.includes('full')||cols.includes('key')))return {i,cols}
 }
}
export function keys(s,n){
 if(!s.trim())return []
 const a=Array(n).fill('')
 const rest=s.toUpperCase().replace(/(?:CÂU\s*)?(\d{1,4})\s*[:.)–-]?\s*([A-F])/gu,(_,num,k)=>{
  if(+num<1||+num>n||a[num-1])throw Error('Số câu ngoài phạm vi hoặc bị lặp: '+num)
  a[num-1]=k;return ''
 })
 if(/[^\s,;|.]/.test(rest)||a.includes(''))throw Error('Cần đúng '+n+' đáp án đánh số từ 1, ví dụ 1A 2C 3B.')
 return a
}
const blank=s=>String(s??'').trim()
export function parse(rows,sheets=[]){
 const h=header(rows)
 if(!h)throw Error('Không tìm thấy tiêu đề. Dùng mẫu CSV hoặc dán câu hỏi theo hướng dẫn.')
 const used=h.cols.filter(Boolean)
 if(new Set(used).size!==used.length)throw Error('Các cột có tên trùng nghĩa. Hãy giữ một cột cho mỗi trường.')
 const ids=new Set(),seen=new Set(),items=[]
 for(const [j,row] of rows.entries()){
  if(j<=h.i||!row.some(blank))continue
  const get=k=>blank(row[h.cols.indexOf(k)])
  const paper=get('paper')||'1', no=get('no')||String(items.length+1), id=get('id')||paper+'-'+no
  const fail=m=>{throw Error('Dòng '+(j+1)+' · '+m)}
  if(!get('title'))fail('Thiếu câu hỏi.')
  if(ids.has(id)||seen.has(JSON.stringify([paper,no])))fail('Trùng ID hoặc số câu trong đề.')
  ids.add(id);seen.add(JSON.stringify([paper,no]))
  const opts=[...'abcdef'].map(get)
  while(opts.length&&!opts.at(-1))opts.pop()
  if(opts.length===1||opts.some(x=>!x)||new Set(opts.map(norm)).size!==opts.length)fail('Phương án bị thiếu hoặc trùng.')
  let key=get('key'),full=get('full')
  if(opts.length){
   if(key){
    let k=key.toUpperCase()
    if(!/^[A-F]$/.test(k))k='ABCDEF'[opts.map(norm).indexOf(norm(key))]
    if(!k||!opts['ABCDEF'.indexOf(k)])fail('Khóa không khớp phương án.')
    key=k
    if(full&&norm(full)!==norm(opts['ABCDEF'.indexOf(k)]))fail('Khóa và đáp án đầy đủ mâu thuẫn.')
   }
  }else{if(full&&key&&norm(full)!==norm(key))fail('Hai đáp án ngắn khác nhau.');key=full||key}
  items.push({id,paper,no,title:get('title'),ctx:get('ctx'),opts,key,why:get('why'),topic:get('topic'),level:get('level')})
  if(items.length>2000)fail('Giới hạn 2.000 câu.')
 }
 if(!items.length)throw Error('Không có câu hỏi.')
 const sheet=n=>sheets.find(x=>slug(x.name)===n)?.rows
 const refs=sheet('dap an nhanh'), essays=sheet('tu luan')
 const ca=!!(refs&&essays&&sheet('tu cham')&&items.every(q=>/^CA4-\d+-\d+$/.test(q.id)))
 const writing={}
 if(ca){
  for(const code of new Set(items.map(q=>q.paper))){
   const paper=items.filter(q=>q.paper===code)
   const group=new Map()
   for(const q of paper)if(q.ctx)group.set(q.ctx,(group.get(q.ctx)||0)+1)
   if(paper.length!==60||group.size!==2||[...group.values()].some(v=>v!==3)||
      paper.filter(q=>!q.opts.length).length!==6||paper.some(q=>!q.topic||!q.level)||
      ['Biết','Hiểu','Vận dụng'].some((l,i)=>paper.filter(q=>q.level===l).length!==[12,18,30][i]))
    throw Error('Đề CA4 '+code+' không đủ 60 câu theo cấu trúc chuẩn.')
   if(!essays.slice(3).some(r=>String(r[0])===code))throw Error('Thiếu bài viết đề '+code)
  }
  for(const q of items){
   const col=refs[2].findIndex(s=>slug(s)==='de '+q.paper.padStart(2,'0'))
   const val=refs.slice(3).find(r=>+r[0]===+q.no)?.[col]
   if(!q.key||norm(q.key)!==norm(val))throw Error('Kiểm tra bảng Đáp án nhanh tại '+q.id)
  }
  for(const row of essays.slice(3))writing[row[0]]={prompt:row.slice(1,3).join('\n\n'),guide:row.slice(3).join('\n'),rubric:sheet('tu cham').slice(3,8)}
 }
 return {items,writing,ca}
}
export function pasted(s){
 if(s.length>500000)throw Error('Văn bản quá dài.')
 const rows=[['Câu hỏi','A','B','C','D','E','F','Khóa']]
 for(const block of s.trim().split(/\n(?=\s*(?:Câu\s+|Question\s+)?\d+[.):]\s+)/i)){
  const parts=block.trim().split(/\n/).map(blank).filter(Boolean)
  const title=parts.shift()?.replace(/^(?:Câu\s+|Question\s+)?\d+[.):]\s+/i,'')
  const opts=[];let key=''
  for(const part of parts){
   const m=part.match(/^([A-F])[.):]\s*(.+)$/i),k=part.match(/^(?:Đáp án|Khóa|Answer)\s*:\s*([A-F])$/i)
   if(m&&m[1].toUpperCase()==='ABCDEF'[opts.length]&&!key)opts.push(m[2])
   else if(k&&!key)key=k[1]
   else throw Error('Kiểm tra từng dòng ở câu '+rows.length+'. Phương án ghi A. rồi đến B.')
  }
  if(opts.length<2)throw Error('Mỗi câu cần ít nhất hai phương án.')
  rows.push([title,...opts,...Array(6-opts.length).fill(''),key])
 }
 return parse(rows)
}
function mix(a){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
export function assemble(items,count){
 if(!Number.isInteger(count)||count<1||count>items.length)throw Error('Chọn từ 1 đến '+items.length+' câu.')
 const groups=new Map()
 for(const q of items){
  const k=q.ctx?JSON.stringify([q.paper,q.ctx]):q
  if(!groups.has(k))groups.set(k,[])
  groups.get(k).push(q)
 }
 const paths=[null]
 for(const group of mix([...groups.values()])){
  for(let i=Math.min(count,paths.length-1+group.length);i>=group.length;i--){
   if(paths[i]===undefined&&paths[i-group.length]!==undefined)paths[i]={group,prev:paths[i-group.length]}
  }
  if(paths[count])break
 }
 if(!paths[count])throw Error('Số câu không phù hợp với nhóm ngữ liệu. Hãy đổi số lượng.')
 const out=[]
 for(let p=paths[count];p;p=p.prev)out.push(...p.group)
 return out
}
export function status(q,v,manual){
 if(!q.key)return 'unknown'
 if(!norm(v))return 'blank'
 if(norm(v)===norm(q.key))return 'right'
 return q.opts.length?'wrong':manual===true?'right':manual===false?'wrong':'check'
}
export function grade(s){
 const states=s.items.map((q,i)=>status(q,s.answers[i],s.manual[i]))
 const count=k=>states.filter(x=>x===k).length
 const right=count('right'),pending=count('unknown')+count('check')
 const points=k=>+(k*(s.ca?70:10)/states.length+(s.ca?Number(s.mark||0):0)).toFixed(2)
 return {states,right,pending,wrong:count('wrong'),blank:count('blank'),min:points(right),max:points(right+pending)+(s.ca&&s.mark===''?30:0)}
}

// Sample whole context blocks within identical topic, level and response-type strata.
export function matrix(items,template){
 const grouped=qs=>{
  const m=new Map()
  for(const q of qs){
   const k=q.ctx?JSON.stringify([q.paper,q.ctx]):q.id
   if(!m.has(k))m.set(k,[])
   m.get(k).push(q)
  }
  return [...m.values()].map(g=>g.sort((a,b)=>Number(a.no)-Number(b.no)))
 }
 const signature=g=>JSON.stringify(g.map(q=>[q.topic,q.level,!!q.ctx,q.opts.length]))
 const buckets=new Map()
 for(const group of grouped(items)){
  const key=signature(group)
  if(!buckets.has(key))buckets.set(key,[])
  buckets.get(key).push(group)
 }
 for(const bucket of buckets.values())mix(bucket)
 return grouped(template).flatMap(group=>{
  const pick=buckets.get(signature(group))?.pop()
  if(!pick)throw Error('Không đủ nhóm phù hợp ma trận.')
  return pick
 })
}
