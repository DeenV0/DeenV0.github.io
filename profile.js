// Load the optional profile UI only as the reader approaches the section.
const one=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]
const lang=()=>document.documentElement.lang
function add(parent,tag,text,cls){
  const el=document.createElement(tag)
  if(cls)el.className=cls
  if(Array.isArray(text)){
    el.dataset.v=text[0]
    el.dataset.e=text[1]
    el.textContent=text[lang()==='vi'?0:1]
  }else if(text)el.textContent=text
  parent.append(el)
  return el
}
function link(parent,url,title,cls){
  const a=add(parent,'a',title,cls)
  a.href=url
  return a
}
const css=add(document.head,'link')
css.rel='stylesheet'
css.href='/profile.css'
const about=one('#about'),certs=all('.certs a')
const skills=[
  ['Hạ tầng & hỗ trợ IT','Infrastructure & IT support','TicketLens','ticketlens','Mạng, máy chủ và ưu tiên xử lý sự cố','Networks, servers and incident triage'],
  ['Tự động hóa dữ liệu','Data automation','DataCheck','datacheck','Kiểm tra dữ liệu CSV và Excel bằng Python','Checking CSV and Excel data with Python'],
  ['AI ứng dụng','Applied AI','EvalLab','lab','Đánh giá phản hồi tiếng Việt theo 7 tiêu chí','Vietnamese responses scored on seven criteria']
]
const timeline=about.querySelector('dl')
const locationLabel=timeline.querySelector('dt:last-of-type')
const milestone=add(timeline,'dt',['Tháng 12 · 2026','December 2026'])
const award=add(timeline,'dd')
link(award,'#credentials',['5 chương trình trên Coursera →','5 Coursera programs →'])
locationLabel.before(milestone,award)
const rail=add(about,'div',null,'skillRail')
for(const [vi,en,project,tool,v,e] of skills){
  const card=link(rail,one('a[data-tool="'+tool+'"]').href)
  card.dataset.tool=tool
  add(card,'b',[vi,en])
  add(card,'span',[v,e])
  add(card,'strong',project+' ↗')
}
const modal=add(document.body,'dialog',null,'kaiModal')
modal.setAttribute('aria-labelledby','kaiTitle')
const tools=add(modal,'div',null,'kaiTools')
const close=add(tools,'button',['Đóng ×','Close ×'])
close.onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
const body=add(modal,'div',null,'kaiSheet')
function show(){
  modal.showModal()
  modal.scrollTop=0
  close.focus({preventScroll:true})
}
function reset(kind){
  modal.className='kaiModal '+kind
  tools.replaceChildren(close)
  body.replaceChildren()
}
const previews=new Set(['L22XVZNU7MTN','9O2G0NUQ523X','DYLKCMP9TF5E','GF124S1X8WXH','W52HNTPG2WDS'])
for(const a of certs){
  const code=a.href.split('/').pop()
  const preview=previews.has(code)?'/credentials/'+code+'.jpg':null
  const topic=a.querySelector('p')
  const title=a.querySelector('h3').textContent
  const issuer=a.querySelector('small').textContent.replace(' ↗','')
  a.querySelector('small').textContent=issuer
  a.setAttribute('aria-haspopup','dialog')
  add(a,'b',preview?['Xem ảnh chứng chỉ ↗','View certificate image ↗']:['Xem chi tiết →','View details →'])
  a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
    e.preventDefault()
    reset('credential')
    add(body,'small',issuer+'   /   '+code)
    add(body,'h2',title).id='kaiTitle'
    add(body,'p',topic.textContent)
    const verify=link(body,a.href,['Xác minh trên Coursera ↗','Verify on Coursera ↗'],'btn')
    verify.target='_blank'
    verify.rel='noopener'
    if(preview){
      const full=link(body,preview,null,'fullImage')
      if(code!=='L22XVZNU7MTN')full.classList.add('widePreview')
      full.target='_blank'
      full.rel='noopener'
      const image=add(full,'img')
      image.alt=title
      image.onerror=()=>image.remove()
      image.src=preview
    }
    show()
  })
}
const cvButton=add(about.firstElementChild,'button',['Xem CV ↗','View CV ↗'],'btn cvOpen')
const second=add(one('#contact .actions'),'button',['Xem CV ↗','View CV ↗'],'btn alt')
function resume(){
  reset('resume')
  const print=add(tools,'button',['In / Lưu PDF','Print / Save PDF'])
  print.onclick=()=>window.print()
  const text=s=>one(s).textContent
  const dd=all('#about dd').map(n=>n.textContent)
  const line=add(body,'div',null,'cvLine')
  add(line,'h2',text('.fullname')+' · Kai Vo').id='kaiTitle'
  add(line,'strong',text('.hero h2'))
  const contacts=add(body,'div',null,'cvLinks')
  add(contacts,'span',dd.at(-1))
  for(const s of ['#email','#contact a[href*="linkedin"]','#contact a[href*="github"]']){
    link(contacts,one(s).href,text(s))
  }
  link(contacts,'https://kaivo.info.vn/','kaivo.info.vn')
  add(body,'p',text('.hero p'))
  add(body,'h3',['Kinh nghiệm','Experience'])
  add(body,'b',one('#about dd').firstChild.textContent+'  /  '+text('#about dd span'))
  add(body,'p',text('#about p'))
  add(body,'h3',['Kỹ năng và dự án','Skills and projects'])
  for(const card of all('.skillRail a')){
    const p=add(body,'p')
    const url=new URL(card.getAttribute('href'),'https://kaivo.info.vn')
    url.host='kaivo.info.vn'
    url.protocol='https:'
    link(p,url.href,card.querySelector('strong').textContent)
    add(p,'span',' · '+card.querySelector('b').textContent+' — '+card.querySelector('span').textContent)
  }
  add(body,'p',text('#about p+p'))
  add(body,'h3',['Học vấn','Education'])
  add(body,'p',dd[1]+' · '+dd[2])
  add(body,'h3',text('#credentials h2'))
  for(const a of certs){
    const p=add(body,'div',null,'cvAward')
    link(p,a.href,a.querySelector('h3').textContent)
    add(p,'span',a.querySelector('small').textContent)
  }
  show()
}
cvButton.onclick=second.onclick=resume
window.dispatchEvent(new Event('scroll'))
css.onload=()=>{
  if(['#credentials','#contact'].includes(location.hash))one(location.hash).scrollIntoView({behavior:'instant'})
  window.dispatchEvent(new Event('scroll'))
}
