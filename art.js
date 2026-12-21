const style=document.createElement('link')
style.rel='stylesheet'
style.href='/showcase/style.css'
document.head.append(style)
const modal=document.createElement('dialog')
modal.className='previewTool'
modal.setAttribute('aria-labelledby','previewName')
modal.innerHTML='<header><b id="previewName"></b><button type="button">×</button></header><img alt=""><footer><span></span><a class="btn" href="#projects"></a></footer>'
document.body.append(modal)
const close=modal.querySelector('button')
close.onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
const buttons=[...document.querySelectorAll('.screen')]
function localize(){
  const lang=document.documentElement.lang
  const vi=lang==='vi'
  close.setAttribute('aria-label',vi?'Đóng':'Close')
  for(const btn of buttons){
    const card=btn.closest('.story')
    const title=card.querySelector('h3').textContent
    const img=btn.querySelector('img')||document.createElement('img')
    img.src='/showcase/'+btn.dataset.screen+'-'+lang+'.png'
    img.alt=''
    img.width=1120
    img.height=730
    btn.prepend(img)
    const label=vi?'Dữ liệu mô phỏng':'Simulated data'
    btn.dataset.label=label
    btn.setAttribute('aria-label',(vi?'Phóng to ảnh ':'Enlarge screenshot of ')+title+' · '+label+' · '+btn.querySelector('span').textContent)
    btn.onclick=()=>{
      const demo=card.querySelector('.demo')
      modal.querySelector('b').textContent=title+' · '+label
      const full=modal.querySelector('img')
      full.src=img.src
      full.alt=btn.getAttribute('aria-label')
      modal.querySelector('span').textContent=btn.querySelector('span').textContent
      const go=modal.querySelector('a')
      go.href=demo.href
      go.textContent=demo.textContent+' ↗'
      modal.showModal()
    }
  }
}
localize()
new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
style.onload=()=>window.dispatchEvent(new Event('scroll'))
