/* global $, tone, reduce */
const cabinet=$('#cabinet'),drawer=$('#drawer'),handle=$('#front')
handle.onclick=()=>{
 const closed=drawer.classList.toggle('closed')
 handle.setAttribute('aria-expanded',!closed)
 tone(closed?86:123,.45,.15,'triangle')
 tone(64,.25,.13,'sine',.32)
}
if(!reduce){
 const sections=[...document.querySelectorAll('section')]
 const clamp=x=>Math.min(1,Math.max(0,x))
 const scrollScene=()=>{
   const h=innerHeight,y=scrollY
   $('#home').style.setProperty('--drift',Math.min(y,h)*.18+'px')
   $('#home').style.setProperty('--fade',1-clamp(y/h*1.6))
   sections.forEach(s=>s.style.setProperty('--progress',clamp((h-s.getBoundingClientRect().top)/(.68*h))))
   cabinet.style.setProperty('--open',clamp((h-cabinet.getBoundingClientRect().top)/Math.min(400,h*.62)))
 }
 addEventListener('scroll',scrollScene,{passive:true})
 addEventListener('resize',scrollScene)
 addEventListener('load',scrollScene)
 scrollScene()
 $('#map').onpointermove=e=>{
   const box=$('#map').getBoundingClientRect()
   $('#map').style.setProperty('--mx',e.clientX-box.left+'px')
   $('#map').style.setProperty('--my',e.clientY-box.top+'px')
 }
 $('.tabs').addEventListener('click',()=>{
   const entry=$('article')
   entry.classList.remove('reveal')
   void entry.offsetWidth
   entry.classList.add('reveal')
 })
}

