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
let vi = (new URL(location.href).searchParams.get('lang') || settings.read('lang')) === 'vi'
let light = settings.read('theme') === 'light'
let answer = ''
const t = (en, vn) => vi ? vn : en

function applyTheme() {
  document.body.classList.toggle('light', light)
  $('#theme').setAttribute('aria-label', light ? t('Use dark mode','Dùng nền tối') : t('Use light mode','Dùng nền sáng'))
  $('#theme svg').innerHTML = light
    ? '<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z"/>'
    : '<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/>'
  $('meta[name="theme-color"]').content = light ? '#f5f8ff' : '#090e18'
  landscape(light)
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
  document.title = t('Kai Vo | IT Support & Python','Kai Vo | Hỗ trợ IT và lập trình Python')
  all('[data-v]').forEach(e => {
    e.dataset.e ??= e.textContent
    e.textContent = vi ? e.dataset.v : e.dataset.e
  })
  all('a.demo').forEach(a => {
    const url = new URL(a.href)
    url.searchParams.set('lang',lang)
    a.href = url.href
  })
  $('#lang').textContent = t('VI','EN')
  $('#lang').setAttribute('aria-label',t('Tiếng Việt','English'))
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
function mark() {
  let id = 'home'
  for (const section of all('main section[id]')) {
    if (section.getBoundingClientRect().top <= 130) id = section.id
  }
  if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 3) id = 'contact'
  all('nav a').forEach(link => {
    if (link.hash === '#'+id) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  })
}
document.body.classList.add('ready')
all('article canvas').forEach(icon)
translate()
mark()
window.addEventListener('scroll',mark,{passive:true})
window.addEventListener('resize',mark)
