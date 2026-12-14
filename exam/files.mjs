export async function workbook(buffer){
  const dv=new DataView(buffer),decode=b=>new TextDecoder().decode(b)
  const u16=i=>dv.getUint16(i,true),u32=i=>dv.getUint32(i,true)
  let p=buffer.byteLength-22
  while(p>=0&&u32(p)!==0x06054b50)p--
  if(p<0||u16(p+10)>2000)throw Error('xlsx')
  const files=new Map(),count=u16(p+10)
  p=u32(p+16)
  for(let i=0;i<count;i++){
    if(u32(p)!==0x02014b50)throw Error('xlsx')
    const name=decode(buffer.slice(p+46,p+46+u16(p+28)))
    files.set(name,{offset:u32(p+42),size:u32(p+20),method:u16(p+10)})
    p+=46+u16(p+28)+u16(p+30)+u16(p+32)
  }
  let remaining=50000000
  async function xml(name){
    const f=files.get(name)
    if(!f||![0,8].includes(f.method))throw Error('xlsx')
    const start=f.offset+30+u16(f.offset+26)+u16(f.offset+28)
    let stream=new Blob([buffer.slice(start,start+f.size)]).stream()
    if(f.method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'))
    const reader=stream.getReader(),chunks=[]
    while(true){
      const {value,done}=await reader.read()
      if(done)break
      remaining-=value.length
      if(remaining<0){await reader.cancel();throw Error('limit')}
      chunks.push(value)
    }
    const text=await new Blob(chunks).text()
    if(text.includes('<!DOCTYPE'))throw Error('xlsx')
    const root=new DOMParser().parseFromString(text,'application/xml')
    if(root.querySelector('parsererror'))throw Error('xlsx')
    return root
  }
  const nodes=(root,name)=>Array.from(root.getElementsByTagNameNS('*',name))
  const txt=node=>nodes(node,'t').map(x=>x.textContent).join('').replace(/_x005F_(?=x[0-9a-f]{4}_)/gi,'_')
  const book=await xml('xl/workbook.xml')
  const tabs=nodes(book,'sheet')
  const relations=nodes(await xml('xl/_rels/workbook.xml.rels'),'Relationship')
  if(tabs.length>20||files.has('xl/vbaProject.bin'))throw Error('limit')
  const sheets=[]
  const strings=files.has('xl/sharedStrings.xml')?nodes(await xml('xl/sharedStrings.xml'),'si').map(txt):[]
  for(const tab of tabs){
  const id=tab.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')
  const target=relations.find(x=>x.getAttribute('Id')===id)?.getAttribute('Target')
  if(!target||!/^\/?(?:xl\/)?worksheets\/[a-z0-9_-]+\.xml$/i.test(target)) throw Error('xlsx')
  const sheet=await xml(target.startsWith('/')?target.slice(1):'xl/'+target)
  const rows=[]
  let width=0
  for(const row of nodes(sheet,'row')){
    const cells=[]
    for(const c of nodes(row,'c')){
      const letters=c.getAttribute('r').match(/^[A-Z]+/)[0]
      const j=[...letters].reduce((a,k)=>26*a+k.charCodeAt(0)-64,0)-1
      if(!Number.isInteger(j)||j<0||j>=100)throw Error('limit')
      const type=c.getAttribute('t'),raw=nodes(c,'v')[0]?.textContent??''
      if(nodes(c,'f').length)throw Error('formula')
      let value=raw
      if(type==='s')value=strings[+raw]
      else if(type==='inlineStr')value=txt(c)
      else if(type==='b')value=raw==='1'?'true':'false'
      cells[j]=value
    }
    if(cells.some(x=>x!=='')){width=Math.max(width,cells.length);rows.push(cells)}
    if(rows.length>20001||width*(rows.length-1)>300000)throw Error('limit')
  }
  sheets.push({name:tab.getAttribute('name'),rows:rows.map(r=>Array.from({length:width},(_,i)=>r[i]??''))})
  }
  return sheets
}

export function fromCSV(text){
  const data=[]
  let row=[],cell='',inside=false,closed=false
  text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')+'\n'
  const first=text.split('\n',1)[0].replace(/"[^"]*"/g,'')
  const sep=[',',';','\t'].sort((a,b)=>first.split(b).length-first.split(a).length)[0]
  for(let i=0;i<text.length;i++){
    const ch=text[i]
    if(inside){
      if(ch!=='"')cell+=ch
      else if(text[i+1]==='"'){cell+='"';i++}
      else{inside=false;closed=true}
    }else if(ch===sep||ch==='\n'){
      row.push(cell);cell='';closed=false
      if(row.length>100)throw Error('limit')
      if(ch==='\n'){
        if(row.length>1||row[0].trim()){
          data.push(row)
          if(data.length>20001||data[0].length*(data.length-1)>300000)throw Error('limit')
          if(row.length!==data[0].length)throw Error('shape')
        }
        row=[]
      }
    }else if(ch==='"'&&!cell&&!closed)inside=true
    else if(closed||ch==='"')throw Error('shape')
    else cell+=ch
  }
  if(inside)throw Error('shape')
  return data
}

