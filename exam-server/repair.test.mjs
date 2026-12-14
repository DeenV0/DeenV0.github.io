import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {audit} from '../exam/audit.mjs'
import {parse,grade} from '../exam/core.mjs'
import {fromCSV} from '../exam/files.mjs'
import {canLink,cleanPool,editor,fillMissing,plan} from '../exam/repair.mjs'
import {encodeBank} from '../exam/export-bank.mjs'

const fixture=()=>parse(fromCSV(readFileSync('exam/demo/audit.csv','utf8'))).items
test('matching the chosen content updates only the shuffled copy and changes its score',()=>{
 const rows=fixture(),h=editor(rows)
 const edits=plan(h.items,0,'B',true)
 assert.deepEqual(edits,[{i:3,id:'02-1',from:'B',to:'C'}])
 h.apply(edits)
 assert.equal(h.items[0],rows[0])
 assert.equal(rows[3].key,'B')
 assert.equal(audit(h.items).conflicts.length,0)
 const score=items=>grade({items:items.slice(3),answers:['C','B'],manual:{}}).min
 assert.equal(score(h.items),10)
 assert.equal(score(rows),5)
 assert.throws(()=>h.apply(edits))
 h.undo()
 assert.deepEqual(h.items,rows)
 h.redo()
 assert.equal(score(h.items),10)
 h.undo()
 h.apply(plan(h.items,2,'C'))
 assert.equal(h.redoable,false)
})
test('invalid or repeated patches leave all rows unchanged',()=>{
 const h=editor(fixture()),a=plan(h.items,1,'B'),b=plan(h.items,2,'C')
 assert.throws(()=>h.apply([...a,{...b[0],to:'D'}]))
 assert.throws(()=>h.apply([...a,...a]))
 assert.throws(()=>plan(h.items,0,'BB'))
 assert.equal(h.undoable,false)
 assert.deepEqual(h.items,fixture())
})
test('handles short answers separately and avoids unsafe position references',()=>{
 const q=fixture()[0]
 for(const title of ['Cả A và B','Tất cả các đáp án trên','A, B và C', 'Both A and B','None of the above', 'Cả 3 đáp án đều đúng']){
  assert.equal(canLink({...q,opts:['1',title]}),false,title)
 }
 const a=[{...q,opts:[],key:''},{...q,opts:[],id:'2',key:'m'}]
 assert.throws(()=>plan(a,0,'m',true))
 assert.equal(plan(a,0,'  0  ')[0].to,'0')
 assert.throws(()=>plan(a,0,'x'.repeat(801)))
 assert.throws(()=>plan([{...q,title:'Gồm A và B'}],0,'B',true))
})
test('paper-level paste maps by ID after ordering and rejects conflicts',()=>{
 const rows=fixture(),subset=[rows[2],rows[0],rows[1]]
 const change=fillMissing(rows,subset,['C','B','A'])
 assert.deepEqual(change.map(c=>c.i),[2])
 assert.throws(()=>fillMissing(rows,subset,['C','A','A']))
 assert.throws(()=>fillMissing(rows,subset,['F','B','A']))
 assert.throws(()=>fillMissing(rows,subset,['C']))
})
test('clean pool excludes cross-topic conflicts and retains entire reading blocks',()=>{
 const rows=fixture()
 assert.deepEqual(cleanPool(rows),{items:[rows[1]],unsafe:3,repeat:1})
 assert.equal(cleanPool(rows,rows.slice(0,1)).items.length,0)
 const h=editor(rows)
 h.apply(plan(h.items,0,'B',true))
 h.apply(plan(h.items,2,'C'))
 assert.deepEqual(cleanPool(h.items).items,h.items.slice(0,3))
 rows[1].ctx=rows[2].ctx='Đọc đoạn sau'
 assert.deepEqual(cleanPool(rows).items,[rows[4]])
 rows[2].key='C'
 assert.deepEqual(cleanPool(rows).items,[rows[1],rows[2],rows[4]])
})
test('2,000 shuffled copies survive a linked edit, undo and redo',()=>{
 const [one,,,two]=fixture()
 const rows=Array.from({length:2000},(_,i)=>({...((i%2)?one:two),id:String(i),no:String(i)}))
 const h=editor(rows)
 h.apply(plan(rows,1,'B',true))
 assert.equal(h.diff.length,1000)
 assert.equal(cleanPool(h.items).items.length,1)
 h.undo();assert.deepEqual(h.items,rows)
 h.redo();assert.equal(audit(h.items).conflicts.length,0)
})
test('refuses to silently truncate an Excel cell',async()=>{
 const rows=fixture()
 rows[0].ctx='x'.repeat(32768)
 await assert.rejects(encodeBank({items:rows}),/32.767/)
})
test('24 papers: one choice changes 18 keys, preserves 102 rows and restores the input',()=>{
 const rows=parse(fromCSV(readFileSync('exam/demo/24-ma-de.csv','utf8'))).items
 const h=editor(rows)
 assert.equal(rows.length,120)
 assert.equal(cleanPool(rows).items.length,4)
 h.apply(plan(rows,0,'B',true))
 assert.equal(h.diff.length,18)
 assert.equal(h.items.filter((q,i)=>q===rows[i]).length,102)
 assert.equal(cleanPool(h.items).items.length,5)
 for(const q of h.items.filter(q=>q.no==='1'))assert.equal(q.opts['ABCD'.indexOf(q.key)],'6')
 h.undo()
 assert.deepEqual(h.items,rows)
})
