// Confidence is a voluntary annotation. It must never enter the grading formula.
import {grade,norm} from './core.mjs'

export const levels={guess:'Đoán',unsure:'Phân vân',sure:'Chắc chắn'}
export const reasons={trap:'Chắc nhưng sai',wrong:'Các câu sai khác',fragile:'Đúng nhưng chưa chắc',blank:'Bỏ trống'}

export function setAnswer(s,i,value){
 if(s.answers[i]!==value && s.confidence)s.confidence[i]=null
 s.answers[i]=value
}
export function confidenceAt(s,i){
 const level=s.confidence?.[i]
 return norm(s.answers[i])&&typeof level==='string'&&Object.hasOwn(levels,level)?level:null
}

export function analyze(s,g=grade(s)){
 const groups={trap:[],wrong:[],fragile:[],blank:[]}
 const bands=Object.fromEntries(Object.keys(levels).map(k=>[k,{right:0,total:0}]))
 let rated=0
 g.states.forEach((state,i)=>{
  if(state==='blank'){groups.blank.push(i);return}
  if(state!=='right'&&state!=='wrong')return
  const level=confidenceAt(s,i)
  if(level){
   rated++
   bands[level].total++
   if(state==='right')bands[level].right++
  }
  if(state==='wrong')groups[level==='sure'?'trap':'wrong'].push(i)
  else if(level==='guess'||level==='unsure')groups.fragile.push(i)
 })
 return {groups,bands,rated,answered:g.right+g.wrong,pending:g.pending}
}

// Positions, rather than user-supplied question IDs, identify the source items.
// Store only the immediate baseline. Do not embed a nested copy of the prior attempt.
export function selectRound(s,keys,limit=Infinity){
 if(!s.finished||s.receipt)return []
 const g=grade(s),{groups}=analyze(s,g)
 const selection=[]
 for(const reason of Object.keys(groups)){
  if(!keys.includes(reason))continue
  for(const i of groups[reason]){
   if(selection.length>=limit)return selection
   selection.push({index:i,original:s.baseline?.[i]?.original??i+1,reason,before:g.states[i]})
  }
 }
 return selection
}

export function compare(s,g=grade(s)){
 if(!Array.isArray(s.baseline)||s.baseline.length!==s.items.length)return null
 const delta={count:0,before:0,after:0,corrected:0,lost:0,filled:0,pending:0}
 for(const [i,state] of g.states.entries()){
  const old=s.baseline[i]?.before
  if(!['right','wrong','blank'].includes(old))return null
  if(state==='check'||state==='unknown'){delta.pending++;continue}
  delta.count++
  if(old==='right'){
   delta.before++
   if(state!=='right')delta.lost++
  }
  if(state==='right'){
   delta.after++
   if(old==='wrong')delta.corrected++
   if(old==='blank')delta.filled++
  }
 }
 return delta
}
