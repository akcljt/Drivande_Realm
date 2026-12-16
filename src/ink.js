import {writeLine} from './sound'

// Measure wrapped lines without splitting the text into separate glyphs.
function linesOf(page){
 const range=document.createRange()
 range.selectNodeContents(page)
 const box=page.getBoundingClientRect()
 const height=parseFloat(getComputedStyle(page).lineHeight)
 const rows=[]
 for(const rect of range.getClientRects()){
  const top=Math.round((rect.top+rect.height/2-box.top)/height-.5)*height
  const previous=rows.at(-1)
  if(previous?.top===top)previous.right=rect.right-box.left
  else rows.push({top,bottom:top+height,left:rect.left-box.left,right:rect.right-box.left})
 }
 return rows
}

export function revealInk(page,pauseMs,advance){
 let frame,timer,stopPen,start
 let rows=linesOf(page)
 const measure=()=>{rows=linesOf(page)}
 const observer=new ResizeObserver(measure)
 observer.observe(page)
 document.fonts.addEventListener('loadingdone',measure)
 function liftPen(){
  stopPen?.()
  stopPen=undefined
 }
 function draw(now){
  start??=now
  let elapsed=now-start
  for(const {left,right,top,bottom} of rows){
   const duration=(right-left)/(bottom-top)*155
   if(elapsed<duration){
    const x=left-12+(right-left+24)*Math.max(0,elapsed/duration)
    const edge=x+1.6*Math.sin(x*.32)+.5*Math.sin(x*.78)
    page.style.clipPath=`polygon(0 0,100% 0,100% ${top}px,${edge+6}px ${top}px,${edge-6}px ${bottom}px,0 ${bottom}px)`
    if(elapsed<0||document.hidden||page.getBoundingClientRect().bottom<0)liftPen()
    else stopPen??=writeLine()
    frame=requestAnimationFrame(draw)
    return
   }
   elapsed-=duration+145
  }
  page.style.clipPath=''
  liftPen()
  timer=setTimeout(advance,pauseMs)
 }
 page.style.clipPath='inset(0 100% 0 0)'
 frame=requestAnimationFrame(draw)
 document.addEventListener('visibilitychange',liftPen)
 return ()=>{
  document.removeEventListener('visibilitychange',liftPen)
  observer.disconnect()
  document.fonts.removeEventListener('loadingdone',measure)
  cancelAnimationFrame(frame)
  clearTimeout(timer)
  liftPen()
 }
}
