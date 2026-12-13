// Keep in-memory work intact when changing language.
const root=document.documentElement
const info=pages[root.dataset.seoPage]
const select=s=>document.querySelector(s)
let previous
function sync(){
 const l=root.lang
 if(previous===l)return
 const i=Number(l==='vi')
 const canonical='https://kaivo.info.vn'+info[i]
 const title=info[i+2],description=info[i+4]
 document.title=title
 select('[rel=canonical]').href=canonical
 select('meta[name=description]').content=description
 select('meta[property="og:url"]').content=canonical
 select('meta[property="og:locale"]').content=i?'vi_VN':'en_US'
 select('meta[property="og:locale:alternate"]').content=i?'en_US':'vi_VN'
 for(const key of ['title','description','image:alt']){
  const value=key==='description'?description:title
  select('meta[property="og:'+key+'"]').content=value
  select('meta[name="twitter:'+key+'"]').content=value
 }
 const schema=select('script[type="application/ld+json"]')
 const graph=JSON.parse(schema.textContent),page=graph['@graph'].find(e=>e['@type'].endsWith('Page'))
 Object.assign(page,{'@id':canonical+'#page',name:title,url:canonical,inLanguage:l,description})
 if(page.mainEntity?.['@type']==='WebApplication')Object.assign(page.mainEntity,{url:canonical,inLanguage:l,description})
 schema.textContent=JSON.stringify(graph)
 if(select('#purpose'))select('#purpose').textContent=description
 for(const a of document.querySelectorAll('[data-tool]')){
  const destination=new URL(a.href)
  destination.pathname=pages[a.dataset.tool][i]
  destination.searchParams.delete('lang')
  a.href=destination.href
  if(a.closest('.privacy-link')&&a.dataset.tool==='privacy')a.textContent=i?'Riêng tư và sao lưu':'Privacy and backups'
 }
 const here=new URL(location.href)
 if(previous||here.searchParams.has('lang')||here.pathname!==info[i]){
  here.pathname=info[i]
  here.searchParams.delete('lang')
  try{history.replaceState(history.state,'',here)}catch{}
 }
 previous=l
}
sync()
new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['lang']})
