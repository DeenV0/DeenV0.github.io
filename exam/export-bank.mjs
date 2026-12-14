// Small, static OOXML workbook. No formulas, links, macros or original file parts.
import {workbook} from './files.mjs'
import {parse} from './core.mjs'
import {keyText} from './repair.mjs'
const utf8=new TextEncoder()
const crcTable=Array.from({length:256},(_,n)=>{
 for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0)
 return n
})
function crc32(bytes){
 let c=-1
 for(const b of bytes)c=(c>>>8)^crcTable[(c^b)&255]
 return (c^-1)>>>0
}
function fields(...values){
 const out=[]
 for(const v of values){
  if(Array.isArray(v))out.push(v[0]&255,(v[0]>>>8)&255,(v[0]>>>16)&255,v[0]>>>24)
  else out.push(v&255,(v>>>8)&255)
 }
 return new Uint8Array(out)
}
async function zip(files){
 const body=[],central=[]
 let offset=0,size=0
 for(const [path,s] of Object.entries(files)){
  const name=utf8.encode(path),raw=utf8.encode(s)
  let packed=raw,method=0
  if(typeof CompressionStream==='function'){
   try{
    const stream=new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))
    packed=new Uint8Array(await new Response(stream).arrayBuffer())
    method=8
   }catch{/* Stored ZIP entries also work in Excel. */}
  }
  const meta=fields(20,0,method,0,33,[crc32(raw)],[packed.length],[raw.length],name.length,0)
  const local=fields([0x04034b50])
  const dir=fields([0x02014b50],20),end=fields(0,0,0,[0],[offset])
  body.push(local,meta,name,packed)
  central.push(dir,meta,end,name)
  size+=dir.length+meta.length+end.length+name.length
  offset+=local.length+meta.length+name.length+packed.length
 }
 const n=Object.keys(files).length
 return new Blob([...body,...central,fields([0x06054b50],0,0,n,n,[size],[offset],0)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
const ns='http://schemas.openxmlformats.org/'
const doc=ns+'officeDocument/2006/relationships'
const main=ns+'spreadsheetml/2006/main'
const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
function escape(s){
 s=String(s??'')
 if(s.length>32767||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/u.test(s))
  throw Error('Có ô vượt 32.767 ký tự hoặc chứa ký tự Excel không hỗ trợ. Hãy rút ngắn hoặc làm sạch ô trước khi xuất.')
 return s.replace(/_x[0-9a-f]{4}_/gi,m=>'_x005F'+m).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\r','&#13;')
}
function col(j){
 let label=''
 for(let n=j+1;n;n=Math.floor((n-1)/26))label=String.fromCharCode(65+(n-1)%26)+label
 return label
}
function sheet({rows,widths,filter}){
 const columns=widths.map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join('')
 const data=rows.map((row,i)=>'<row r="'+(i+1)+'">'+row.map((v,j)=>
  '<c r="'+col(j)+(i+1)+'" t="inlineStr"><is><t xml:space="preserve">'+escape(v)+'</t></is></c>'
 ).join('')+'</row>').join('')
 const freeze=filter?'<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>':''
 const selector=filter?'<autoFilter ref="A1:'+col(widths.length-1)+rows.length+'"/>':''
 return xml+'<worksheet xmlns="'+main+'">'+freeze+'<cols>'+columns+'</cols><sheetData>'+data+'</sheetData>'+selector+'</worksheet>'
}
function tables(bank,diff){
 const rows=[['ID','Đề','Câu','Câu hỏi','A','B','C','D','E','F','Khóa','Ngữ liệu','Chủ đề','Mức độ','Giải thích']]
 for(const q of bank.items)rows.push([q.id,q.paper,q.no,q.title,...q.opts,...Array(6-q.opts.length).fill(''),q.key,q.ctx,q.topic,q.level,q.why])
 const tabs=[{title:'Ngân hàng',rows,widths:[16,9,8,58,22,22,22,22,22,22,16,46,22,15,48],filter:true}]
 if(diff.length){
  const changes=[['ID','Đề','Câu','Nội dung cần đối chiếu','Trước khi sửa','Sau khi sửa']]
  for(const {i,from,to} of diff){
   const q=bank.items[i]
   changes.push([q.id,q.paper,q.no,q.title,keyText(q,from),keyText(q,to)])
  }
  tabs.push({title:'Thay đổi',rows:changes,widths:[16,9,8,54,34,34],filter:true})
 }
 if(bank.ca){
  const papers=[...new Set(bank.items.map(q=>q.paper))]
  const map=new Map(bank.items.map(q=>[JSON.stringify([q.paper,+q.no]),q.key]))
  const refs=[['CA4'],['Khóa theo từng mã đề'],['Câu',...papers.map(p=>'Đề '+p.padStart(2,'0'))]]
  for(let i=1;i<=60;i++)refs.push([i,...papers.map(p=>map.get(JSON.stringify([p,i])))])
  const essays=[['CA4'],['Nghị luận'],['Đề','Ngữ liệu','Yêu cầu','Gợi ý']]
  for(const p of papers){
   const {prompt,guide}=bank.writing[p]
   const [ctx,...rest]=prompt.split('\n\n')
   essays.push([p,ctx,rest.join('\n\n'),guide])
  }
  tabs.push({title:'Đáp án nhanh',rows:refs,widths:refs[2].map(()=>14)},
   {title:'Tự luận',rows:essays,widths:[12,56,56,64]},
   {title:'Tự chấm',rows:[['CA4'],['Tự chấm'],['Tiêu chí','Điểm','Chi tiết'],...bank.writing[papers[0]].rubric],widths:[34,12,68]})
 }
 return tabs
}
export async function encodeBank(bank,diff=[]){
 const tabs=tables(bank,diff)
 const rels=body=>xml+'<Relationships xmlns="'+ns+'package/2006/relationships">'+body+'</Relationships>'
 const overrides=tabs.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')
 const files={
  '[Content_Types].xml':xml+'<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+overrides+'</Types>',
  '_rels/.rels':rels('<Relationship Id="rId1" Type="'+doc+'/officeDocument" Target="xl/workbook.xml"/>'),
  'xl/workbook.xml':xml+'<workbook xmlns="'+main+'" xmlns:r="'+doc+'"><sheets>'+tabs.map((t,i)=>'<sheet name="'+t.title+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>',
  'xl/_rels/workbook.xml.rels':rels(tabs.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+doc+'/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join(''))
 }
 tabs.forEach((tab,i)=>files['xl/worksheets/sheet'+(i+1)+'.xml']=sheet(tab))
 const file=await zip(files)
 if(file.size>5000000)throw Error('Bản Excel vượt giới hạn nhập lại 5 MB. Hãy chia nhỏ ngân hàng.')
 return file
}
// Re-open through the actual importer. Compare fields explicitly, including IDs and leading zeros.
export async function checkedWorkbook(bank,diff){
 const blob=await encodeBank(bank,diff)
 const sheets=await workbook(await blob.arrayBuffer())
 const copy=parse(sheets[0].rows,sheets)
 if(copy.ca!==!!bank.ca||copy.items.length!==bank.items.length||
    copy.items.some((q,i)=>Object.keys(q).some(k=>JSON.stringify(q[k])!==JSON.stringify(bank.items[i][k])))||
    (bank.ca&&Object.keys(copy.writing).some(p=>['prompt','guide','rubric'].some(k=>JSON.stringify(copy.writing[p][k])!==JSON.stringify(bank.writing[p][k])))))
  throw Error('Bản Excel chưa khớp với ngân hàng. Hãy giữ tệp gốc.')
 return blob
}
