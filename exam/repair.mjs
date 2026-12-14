// The editor owns a working copy. History contains patches, never whole bank snapshots.
import {audit,canonical,signature} from './audit.mjs'

const letters='ABCDEF'
export function keyText(q,key=q.key){
 if(!key)return 'Chưa có'
 return q.opts.length?key+' · '+q.opts[letters.indexOf(key)]:key
}

// Positional references can change meaning after reordering. Prefer single-row review.
const position=/(?:^|[^\p{L}\d])[A-F]\s*(?:,|[&+\/]|và|hoặc|với|đến|and|or|hay|lẫn)\s*[A-F](?![\p{L}\d])|(?:đáp án|phương án|lựa chọn|option|answer|câu|ý)\s+[A-F](?![\p{L}\d])|(?:tất cả|cả (?:hai|ba|bốn|năm|sáu|[2-6])|các (?:ý|đáp án|lựa chọn|phương án) (?:ở )?trên|cùng đúng|đều đúng|ở trên|nêu trên|bên trên|phía trên|ở dưới|(?:all|none|both) of the (?:above|below))/iu
export function canLink(q){
 return q.opts.length>1 && ![q.title,q.ctx,...q.opts].some(s=>position.test(canonical(s)))
}
export function groupIndex(items){
 const groups=new Map()
 return items.map((q,i)=>{
  const id=signature(q)
  if(!groups.has(id))groups.set(id,[])
  const rows=groups.get(id)
  rows.push(i)
  return rows
 })
}
function patch(q,i,to){
 if(!q||typeof to!=='string')throw Error('Không tìm thấy câu hỏi.')
 to=to.trim()
 if(to&&q.opts.length&&(!/^[A-F]$/.test(to)||!q.opts[letters.indexOf(to)]))throw Error('Đáp án ngoài phạm vi.')
 if(!q.opts.length&&to.length>800)throw Error('Tối đa 800 ký tự cho đáp án ngắn.')
 return {i,id:q.id,from:q.key,to}
}
export function plan(items,index,key,linked=false){
 const q=items[index],one=patch(q,index,key)
 if(!linked)return one.to===one.from?[]:[one]
 if(!one.to||!canLink(q))throw Error('Cần sửa riêng từng câu.')
 const value=canonical(q.opts[letters.indexOf(one.to)])
 return groupIndex(items)[index].map(i=>{
  const target=items[i]
  const j=target.opts.findIndex(o=>canonical(o)===value)
  if(j<0||!canLink(target))throw Error('Hãy kiểm tra từng câu.')
  return patch(target,i,letters[j])
 }).filter(x=>x.from!==x.to)
}
export function fillMissing(items,paperRows,keys){
 if(keys.length!==paperRows.length)throw Error('Hãy nhập đủ khóa của mã đề.')
 const byID=new Map(items.map((q,i)=>[q.id,i]))
 return paperRows.map((q,j)=>{
  const i=byID.get(q.id)
  if(!q.opts.length||!keys[j]||q.key&&q.key!==keys[j])throw Error('Khóa xung đột ở vị trí '+(j+1))
  return patch(items[i],i,keys[j])
 }).filter(x=>x.from!==x.to)
}
export function editor(source){
 const past=[],future=[]
 let current=source
 function write(changes,reverse=false){
  if(!changes.length)throw Error('Chưa có thay đổi.')
  const next=current.slice(),seen=new Set()
  for(const {i,id,from,to} of changes){
   const q=current[i]
   if(!q||seen.has(i)||q.id!==id||q.key!==(reverse?to:from))throw Error('Dữ liệu đã thay đổi. Hãy xem lại.')
   seen.add(i)
   if(!reverse&&patch(q,i,to).to!==to)throw Error('Đáp án chưa chuẩn hóa.')
   next[i]={...q,key:reverse?from:to}
  }
  current=next
 }
 return {
  get items(){return current},
  get undoable(){return !!past.length},
  get redoable(){return !!future.length},
  get diff(){return current.flatMap((q,i)=>q.key===source[i].key?[]:[{i,id:q.id,from:source[i].key,to:q.key}])},
  apply(changes){
   write(changes)
   past.push(changes.map(c=>({...c})))
   if(past.length>100)past.shift()
   future.length=0
  },
  undo(){if(past.length){write(past.at(-1),true);future.push(past.pop())}},
  redo(){if(future.length){write(future.at(-1));past.push(future.pop())}}
 }
}

// Select entire passage blocks in source order. Never borrow a key from another paper.
// Conflicts are computed before topic filtering, so a filter cannot hide a bad key.
export function cleanPool(all,eligible=all){
 const {conflicts}=audit(all)
 const blocked=new Set(conflicts.flat().map(i=>all[i].id))
 const blocks=new Map()
 for(const q of eligible){
  const k=q.ctx?JSON.stringify([q.paper,q.ctx]):q
  if(!blocks.has(k))blocks.set(k,[])
  blocks.get(k).push(q)
 }
 const taken=new Set(),items=[]
 let unsafe=0,repeat=0
 for(const rows of blocks.values()){
  if(rows.some(q=>!q.key||blocked.has(q.id))){unsafe+=rows.length;continue}
  const ids=rows.map(q=>signature(q))
  if(new Set(ids).size!==ids.length||ids.some(id=>taken.has(id))){repeat+=rows.length;continue}
  ids.forEach(id=>taken.add(id))
  items.push(...rows)
 }
 return {items,unsafe,repeat}
}
