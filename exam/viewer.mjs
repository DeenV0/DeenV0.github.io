let pdf,files=[],urls=[],page=1,zoom=100,version=0
export function reset(){
 version++;pdf?.destroy();pdf=null;page=1;zoom=100
 for(const url of urls)URL.revokeObjectURL(url)
 files=[];urls=[]
}
export async function openPages(list){
 reset()
 if(!list.length||list.length>10||list.reduce((n,f)=>n+f.size,0)>20000000)throw Error('Tối đa 10 ảnh hoặc 1 PDF, tổng 20 MB.')
 const isPDF=/\.pdf$/i.test(list[0].name)
 if(isPDF){
  if(list.length!==1)throw Error('Vui lòng chọn riêng một PDF.')
  const lib=await import('./vendor/pdf.min.mjs')
  lib.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',import.meta.url).href
  const data=new Uint8Array(await list[0].arrayBuffer())
  if(!new TextDecoder().decode(data.slice(0,1024)).includes('%PDF-'))throw Error('Nội dung PDF không hợp lệ.')
  pdf=await lib.getDocument({data,isEvalSupported:false,useSystemFonts:true,enableXfa:false,useWasm:false}).promise
  if(pdf.numPages>50){reset();throw Error('Tách PDF thành các phần tối đa 50 trang.')}
 }else{
  for(const f of list){
   const head=new Uint8Array(await f.slice(0,8).arrayBuffer())
   if(!(head[0]===255&&head[1]===216&&head[2]===255||head.join(',')==='137,80,78,71,13,10,26,10'))throw Error('Chọn ảnh JPG hoặc PNG.')
   const im=new Image()
   const url=URL.createObjectURL(f);urls.push(url);im.src=url;await im.decode()
   if(im.naturalWidth*im.naturalHeight>12500000)throw Error('Mỗi ảnh tối đa 12,5 megapixel.')
  }
 }
 files=list
}
export const total=()=>pdf?.numPages||files.length
export async function show(root){
 if(!root||!total())return
 const v=++version
 root.innerHTML=`<div class="tools"><button id="pgprev" aria-label="Trang trước" ${page<=1?'disabled':''}>←</button><button id="pgnext" aria-label="Trang sau" ${page>=total()?'disabled':''}>→</button><button id="less" aria-label="Thu nhỏ">−</button><button id="more" aria-label="Phóng to">+</button></div><small>Trang ${page}/${total()} · ${zoom}%</small><div class="viewer" tabindex="0" aria-label="Bản gốc"></div>`
 const frame=root.querySelector('.viewer')
 for(const [id,step,delta] of [['pgprev',-1,0],['pgnext',1,0],['less',0,-25],['more',0,25]]){
  root.querySelector('#'+id).onclick=()=>{page+=step;zoom=Math.min(300,Math.max(75,zoom+delta));show(root)}
 }
 try{
  let media
  if(pdf){
   const p=await pdf.getPage(page)
   if(v!==version)return
   const view=p.getViewport({scale:1})
   const viewport=p.getViewport({scale:Math.min(1900/view.width,3000/view.height)})
   media=document.createElement('canvas')
   media.width=viewport.width;media.height=viewport.height
   await p.render({canvasContext:media.getContext('2d'),viewport}).promise
  }else{media=new Image();media.src=urls[page-1];media.alt='Đề gốc trang '+page}
  media.style.width=zoom+'%'
  if(v===version)frame.append(media)
 }catch{frame.textContent='Không hiển thị được trang này. Hãy dùng ảnh PNG hoặc JPG.'}
}
