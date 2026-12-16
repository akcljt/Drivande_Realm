import {starfield} from './starfield'
import {reduced} from './locale'
import {playMapOpen} from './sound'
export const clamp=n=>Math.min(1,Math.max(0,n))

export function scrollEffects(){
 if(reduced)return
 const stopStars=starfield(document.querySelector('.stars'))
 const root=document.documentElement
 const items=document.querySelectorAll('#atlas,.cabinet')
 const chart=document.querySelector('.chart')
 const home=document.querySelector('#home')
 let folded=true
 function update(){
  const h=innerHeight
  root.style.setProperty('--read',clamp(scrollY/Math.max(1,root.scrollHeight-h)))
  if(!home)return
  const bounds=chart.getBoundingClientRect()
  const unroll=clamp((h-bounds.top)/Math.min(h*.74,bounds.height*.93))
  chart.style.setProperty('--unroll',unroll)
  // Rearm only after the entire map has folded away above its reveal point.
  if(unroll===0)folded=true
  if(folded&&unroll>=.16){
   folded=false
   if(bounds.bottom>0)playMapOpen()
  }
  chart.style.setProperty('--orbit',clamp((h-bounds.top)/(h+bounds.height)))
  home.style.setProperty('--exit',clamp(scrollY/home.offsetHeight))
  items.forEach(item=>{
   const y=item.getBoundingClientRect().top
   item.style.setProperty('--progress',clamp((h-y)/Math.min(h*.65,500)))
  })
 }
 function pointer(e){
  home.style.setProperty('--px',e.clientX/innerWidth-.5)
  home.style.setProperty('--py',e.clientY/innerHeight-.5)
 }
 update()
 window.addEventListener('scroll',update,{passive:true})
 window.addEventListener('resize',update)
 window.addEventListener('load',update)
 home?.addEventListener('pointermove',pointer)
 return ()=>{
  stopStars()
  window.removeEventListener('scroll',update)
  window.removeEventListener('resize',update)
  window.removeEventListener('load',update)
  home?.removeEventListener('pointermove',pointer)
 }
}


