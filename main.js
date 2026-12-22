const $ = selector => document.querySelector(selector)
const all = selector => document.querySelectorAll(selector)
const settings = {
  read(key) {
    try { return localStorage.getItem('kai.' + key) } catch { return null }
  },
  save(key, value) {
    try { localStorage.setItem('kai.' + key, value) } catch { /* session only */ }
  }
}
let vi = (new URL(location.href).searchParams.get('lang') || (document.documentElement.lang==='vi'?'vi':settings.read('lang'))) === 'vi'
let light = settings.read('theme') === 'light'

let answer = ''
const t = (en, vn) => vi ? vn : en

const loadProfile=()=>import('/profile.js').catch(()=>null)
$('#quickCV').onclick=async()=>{
  const profile=await loadProfile()
  if(profile?.resume)profile.resume()
  else location.hash='about'
}
if('IntersectionObserver' in window){
  const near=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)){
      near.disconnect()
      loadProfile()
    }
  },{rootMargin:'550px'})
  all('#about,#credentials,#contact').forEach(e=>near.observe(e))
}else loadProfile()

const more=$('#more'),courses=$('#courses')
more.onclick=async()=>{
  if(more.ariaBusy==='true')return
  more.ariaBusy='true'
  try{
    if(!courses.children.length){
      const m=await import('/courses.js')
      courses.textContent=''
      m.list(courses)
    }
    courses.hidden=!courses.hidden
  }catch{
    courses.hidden=false
    courses.textContent=t('Unable to load. Try again.','Chưa tải được. Vui lòng thử lại.')
  }finally{
    more.ariaBusy='false'
    more.setAttribute('aria-expanded',String(!courses.hidden))
    if(!courses.hidden)more.scrollIntoView({block:'start'})
  }
}

function applyTheme() {
  document.body.classList.toggle('light', light)
  $('#theme').setAttribute('aria-label', light ? t('Use dark mode','Dùng nền tối') : t('Use light mode','Dùng nền sáng'))
  $('#theme svg').innerHTML = light
    ? '<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z"/>'
    : '<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/>'
  $('meta[name="theme-color"]').content = light ? '#f5f8ff' : '#070913'

}

function feedback() {
  if (!answer) return
  all('[data-answer]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.answer === answer)))
  $('#feedback').textContent = answer === 'A'
    ? t('Correct. T01, T02 and T03 are the three distinct IDs.','Đúng. Ba mã khác nhau là T01, T02 và T03.')
    : t('B counts log entries. A counts unique IDs, so the answer is three.','B đếm số dòng. A đếm các mã duy nhất nên kết quả là ba.')
}

function translate() {
  const lang = vi ? 'vi' : 'en'
  document.documentElement.lang = lang
  const sampleLink=document.querySelector('a[href^="https://exam.kaivo.info.vn/demo/"]')
  if(sampleLink)sampleLink.href='https://exam.kaivo.info.vn/demo/?lang='+lang
  all('[data-v]').forEach(e => {
    if (!vi && !e.dataset.e) return
    e.dataset.e ??= e.textContent
    const value = vi ? e.dataset.v : e.dataset.e
    if (e.textContent !== value) e.textContent = value
  })
  $('#lang').textContent = t('VI','EN')
  $('#lang').setAttribute('aria-label',t('VI · Tiếng Việt','EN · English'))
  $('nav').setAttribute('aria-label',t('Main','Điều hướng chính'))
  $('#notice').textContent = ''
  applyTheme()
  feedback()
}

$('#theme').onclick = () => {
  light = !light
  settings.save('theme',light?'light':'dark')
  applyTheme()
}
$('#lang').onclick = () => {
  vi = !vi
  settings.save('lang',vi?'vi':'en')
  const url = new URL(location.href)
  url.searchParams.set('lang',vi?'vi':'en')
  try { history.replaceState(null,'',url) } catch { /* local preview */ }
  translate()
  scheduleMark()
}
all('[data-answer]').forEach(b => b.onclick = () => {
  answer = b.dataset.answer
  feedback()
})
$('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('#email').textContent)
    $('#notice').textContent = t('Email address copied.','Đã sao chép địa chỉ email.')
  } catch {
    const range = document.createRange()
    range.selectNodeContents($('#email'))
    window.getSelection().removeAllRanges()
    window.getSelection().addRange(range)
    $('#notice').textContent = t('Address selected. Use Copy on your device.','Đã chọn địa chỉ. Hãy dùng lệnh sao chép trên thiết bị.')
  }
}
let activeId, frame
const sections = all('main > section[id]')
const navLinks = all('nav a')
function mark() {
  frame = null
  let id = 'home'
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= 130) id = section.id
  }
  if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 3) id = 'contact'
  if (activeId === id) return
  activeId = id
  navLinks.forEach(link => {
    if (link.hash === '#'+id) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  })
}
function scheduleMark() {
  if (frame == null) frame = requestAnimationFrame(mark)
}
translate()
document.body.classList.add('ready')
if(!location.hash&&!scrollY) $('.hero').classList.add('opening')
// Load the decorative scene after the controls are ready.
document.addEventListener("DOMContentLoaded", () => {
  requestAnimationFrame(() => {
    observeCards()
    requestAnimationFrame(startCinema)
  })
}, {once:true})
function observeCards(){
  const load=()=>import('/art.js')
  if(!window.IntersectionObserver)return load()
  const io=new IntersectionObserver(entries=>{
    if(entries[0].isIntersecting){io.disconnect();load()}
  },{rootMargin:'92px'})
  io.observe($('#grid'))
}
scheduleMark()
window.addEventListener('scroll',scheduleMark,{passive:true})
window.addEventListener('resize',scheduleMark)
if(!vi)document.fonts?.ready.then(scheduleMark)

const menu = $('#menu')
function toggleMenu(open) {
  $('#links').classList.toggle('open',open)
  menu.setAttribute('aria-expanded',String(open))
}
menu.onclick = () => {
  const open = menu.getAttribute('aria-expanded') !== 'true'
  toggleMenu(open)
  if (open) $('#links a').focus()
}
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false)
    menu.focus()
  }
})
document.addEventListener('click',event => {
  if (!menu.contains(event.target)) toggleMenu(false)
})
document.addEventListener('focusin',event => {
  if (!event.target.closest('#links,#menu')) toggleMenu(false)
})
