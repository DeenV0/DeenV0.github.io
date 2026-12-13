const weights = [25,20,15,10,10,10,10]
function evaluate(review){
 const score = values=>{
  if(values.length!==7 || values.some(x=>!Number.isInteger(x)||x<1||x>5))throw Error('scores')
  return values.reduce((s,x,i)=>s+x*weights[i],0)/5
 }
 const A=score(review.scores.A), B=score(review.scores.B)
 const {A:a,B:b}=review.critical
 const preference=a?(b?'neither':'B'):b?'A':Math.abs(A-B)<3?'tie':A>B?'A':'B'
 return {A,B,preference}
}
function csvReport(rows){
 const fields=['id','category','A','B','preference','key','updated']
 return [fields.join(','),...rows.map(r=>fields.map(k=>r[k]??'').join(','))].join('\r\n')
}
if(typeof module!=='undefined')module.exports={evaluate,csvReport}
