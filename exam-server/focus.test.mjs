import test from 'node:test'
import assert from 'node:assert/strict'
import {grade} from '../exam/core.mjs'
import {analyze,compare,selectRound,setAnswer} from '../exam/focus.mjs'
import {profile} from '../exam/examples.mjs'
import {parse} from '../exam/core.mjs'
import {fromCSV} from '../exam/files.mjs'
import {readFileSync} from 'node:fs'
const items=parse(fromCSV(readFileSync('exam/sample.csv','utf8'))).items

test('Identical scores lead to different, explainable queues',()=>{
 const a=profile(items,'A'),b=profile(items,'B')
 assert.deepEqual(grade(a),grade(b))
 assert.equal(grade(a).right,8)
 assert.deepEqual(a.answers,b.answers)
 const keys=['wrong','trap','fragile','wrong']
 assert.deepEqual(selectRound(a,keys).map(q=>q.original),[2,8,5,10,3])
 assert.deepEqual(selectRound(b,keys,5).map(q=>q.original),[5,10,2,8,1])
 assert.equal(analyze(a).rated,12)
 assert.equal(selectRound({...a,receipt:true},keys).length,0)
})
test('Changed answers lose confidence, flags and score remain independent',()=>{
 const a=profile(items,'A')
 setAnswer(a,1,'')
 assert.equal(a.confidence[1],null)
 assert.deepEqual(analyze(a).groups.blank,[1])
 assert.equal(analyze(a).rated,11)
 setAnswer(a,1,'B')
 a.flags[1]=true
 assert.equal(analyze(a).rated,11)
 assert.equal(grade(a).right,9)
})
test('Paired change distinguishes corrected, lost, recovered blanks and pending',()=>{
 const s={items:items.slice(0,4),answers:['B','A','C','abc'],manual:{},baseline:['wrong','right','blank','right'].map(before=>({before}))}
 assert.deepEqual(compare(s),{count:3,before:1,after:2,corrected:1,lost:1,filled:1,pending:1})
 s.manual[3]=true
 assert.deepEqual(compare(s),{count:4,before:2,after:3,corrected:1,lost:1,filled:1,pending:0})
 assert.equal(compare({...s,baseline:null}),null)
})
test('Repeated rounds keep original positions and never embed prior attempts',()=>{
 const first=profile(items,'B')
 const baseline=selectRound(first,['trap'])
 const second={items:baseline.map(r=>items[r.index]),baseline,answers:['B','D'],manual:{},finished:1}
 assert.deepEqual(selectRound(second,['wrong']),[
  {index:0,original:5,before:'wrong',reason:'wrong'},{index:1,original:10,before:'wrong',reason:'wrong'}
 ])
})
