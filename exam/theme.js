;(()=>{
 const root=document.documentElement,system=matchMedia('(prefers-color-scheme: dark)')
 let preference
 try{preference=localStorage.getItem('examlab.theme')}catch{}
 function apply(){
  const dark=preference?preference==='dark':system.matches
  root.dataset.theme=dark?'dark':'light'
  const toggle=document.getElementById('theme')
  if(!toggle)return
  toggle.title=dark?'Chuyển sang chế độ sáng':'Chuyển sang chế độ tối'
  toggle.setAttribute('aria-label',toggle.title)
  toggle.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">'+(dark?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>':'<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>')+'</svg>'
  toggle.onclick=()=>{
   preference=dark?'light':'dark'
   try{localStorage.setItem('examlab.theme',preference)}catch{}
   apply()
  }
 }
 apply()
 document.addEventListener('DOMContentLoaded',apply)
 system.addEventListener('change',apply)
})()
