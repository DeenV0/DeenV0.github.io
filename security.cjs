const fs=require('node:fs'),assert=require('node:assert/strict')
const read=path=>fs.readFileSync(path,'utf8')
const LocalData=require('./local-data.js')
const {exportCSV,fromCSV}=require('./datacheck/engine.js')
const shift={id:'dddaa200-ffab-4dd9-8042-3711caf01fea',date:'2026-12-13',start:'21:00',end:'02:00',pause:10}
const book={rows:[shift],months:{'2026-12':{rate:25000,hours:8,factor:1,paid:null,credited:null}}}
assert.equal(LocalData.shift(book),book)
assert.throws(()=>LocalData.shift({...book,rows:[shift,shift]}))
assert.throws(()=>LocalData.shift({...book,months:{'2026-12':{...book.months['2026-12'],hours:0}}}))
assert.throws(()=>LocalData.shift({...book,rows:[{...shift,date:'2026-02-30'}]}))
const draft={scores:{A:Array(7).fill(0),B:Array(7).fill(0)},critical:{A:false,B:false},errors:{A:[],B:[]},rationale:'',correction:''}
const lab={reviews:{'IT-001':draft},current:'IT-001',custom:[]}
assert.equal(LocalData.lab(lab),lab)
assert.throws(()=>LocalData.lab({...lab,current:'unknown'}))
assert.throws(()=>LocalData.lab({...lab,reviews:{'IT-001':{...draft,done:true}}}))
const cells=['=2+3','@example','  +item','-17','0012','Hà Nội']
assert.deepEqual(fromCSV(exportCSV({headers:['field'],rows:cells.map(x=>[x])})).rows.flat(),["'=2+3","'@example","'  +item",'-17','0012','Hà Nội'])
assert.throws(()=>fromCSV('a\n'+'x\n'.repeat(20001)),/limit/)
for(const path of ['index.html','404.html','shiftpay/index.html','sheetdiff/index.html','ticketlens/index.html','datacheck/index.html','lab/index.html','privacy/index.html']){
 const html=read(path)
 for(const rule of ["default-src 'none'","script-src 'self';","connect-src 'none'","form-action 'none'","object-src 'none'","base-uri 'none'"])assert.ok(html.includes(rule),path)
 assert.doesNotMatch(html,/<script(?![^>]*(src=|application\/ld\+json))[^>]*>/i)
 if(!path.startsWith('privacy/')&&path!=='404.html')assert.ok(html.includes('privacy/index.html'))
}
for(const path of ['datacheck/ui.js','sheetdiff/app.js','ticketlens/app.js'])assert.ok(read(path).includes('5000000'))
console.log('Local record, export, file size and content policy checks passed')
