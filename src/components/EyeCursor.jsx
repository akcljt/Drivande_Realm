import {useEffect,useRef} from 'react'
import './eye.css'

const lid=new Path2D('M-16 0 Q-3 -13 16 -1 Q3 13 -16 0Z')
const pupil=new Path2D('M0 -6 Q1 -1 3 0 Q1 1 0 6 Q-1 1 -3 0 Q-1 -1 0 -6Z')

function drawEye(ctx,x,y,gaze,open,link,pressed){
 ctx.save()
 ctx.translate(x,y)
 ctx.scale(link?1.12:1,open)
 ctx.lineJoin='round'
 ctx.fillStyle='#0a1714'
 ctx.fill(lid)
 ctx.strokeStyle='#04100d'
 ctx.lineWidth=4
 ctx.stroke(lid)
 ctx.strokeStyle=pressed?'#000000':link?'#ffe1a0':'#dcf9cb'
 ctx.lineWidth=1.8
 ctx.stroke(lid)
 ctx.clip(lid)
 ctx.translate(gaze.x,gaze.y)
 ctx.fillStyle=pressed?'#ff3026':link?'#ffcf75':'#bdebb4'
 ctx.beginPath()
 ctx.ellipse(0,0,5.2,7,0,0,Math.PI*2)
 ctx.fill()
 ctx.fillStyle='#091612'
 ctx.fill(pupil)
 ctx.fillStyle='white'
 ctx.beginPath()
 ctx.arc(-2,-2,1,0,Math.PI*2)
 ctx.fill()
 ctx.restore()
}

function drawOoze(ctx,x,y,age,open,mirror,sway){
 // One continuous slick clings to the lid as its lobes stretch and recede.
 const pulse=(start,end)=>{
  const t=Math.max(0,Math.min(1,(age-start)/(end-start)))
  return Math.sin(Math.PI*t)**1.4
 }
 const pool=pulse(0,1)**.5
 ctx.save()
 ctx.translate(x,y)
 ctx.scale(mirror,1)
 ctx.globalAlpha=Math.min(1,pool*3)
 const film=ctx.createLinearGradient(-14,0,13,4)
 ;['#100e17','#425759','#09080f','#100c19','#050509','#30233f','#0e1119','#030306','#283d3a','#080710'].forEach((color,i)=>film.addColorStop(i/9,color))
 ctx.fillStyle=film
 ctx.strokeStyle='#82749faa'
 ctx.lineWidth=.65
 ctx.beginPath()
 ctx.moveTo(-14,open)
 const waves=[[-10,2.5,10*pulse(.05,.74)],[-3,3.6,30*pulse(.13,.96)],[4,2,7*pulse(.31,.9)],[10,3,17*pulse(.21,.82)]]
 for(const [cx,r,length] of waves){
  const base=(6-cx*cx*.021)*open+pool*3
  const tip=base+length
  const bend=(sway+Math.sin(age*9+cx)*1.5)*length/30
  ctx.quadraticCurveTo(cx-r,base-2,cx-r*.78,base)
  ctx.bezierCurveTo(cx-r*.4,base+length*.65,cx+bend-r*1.4,tip,cx+bend,tip)
  ctx.bezierCurveTo(cx+bend+r*1.4,tip,cx+r*.42,base+length*.53,cx+r*.78,base)
 }
 ctx.lineTo(14,open)
 ctx.closePath()
 ctx.fill()
 ctx.stroke()
 ctx.clip()
 ctx.lineCap='round'
 for(const [cx,r,length] of waves){
  const base=(6-cx*cx*.021)*open+pool*3
  const bend=(sway+Math.sin(age*9+cx)*1.5)*length/30
  ctx.strokeStyle='#83c4b9aa'
  ctx.beginPath()
  ctx.moveTo(cx-r*.55,base)
  ctx.quadraticCurveTo(cx-r*.3,base+length*.55,cx+bend-r*.63,base+length*.8)
  ctx.stroke()
  ctx.fillStyle='#caa3e8'
  ctx.beginPath()
  ctx.ellipse(cx+bend-.6,base+length-1,.85,.46,-.4,0,Math.PI*2)
  ctx.fill()
 }
 ctx.restore()
}

export default function EyeCursor(){
 const ref=useRef(null)
 useEffect(()=>{
  const canvas=ref.current
  const eye=canvas.firstElementChild
  const ctx=eye.getContext('2d')
  if(!ctx)return
  ctx.setTransform(2,0,0,2,0,0)
  const root=document.documentElement
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const gaze={x:0,y:0}
  let x=0,y=0,vx=0,vy=0,last=0,frame,visible=false,touch=false,link=false
  let blink=0,nextOoze=0,ooze,hideAt=Infinity,redUntil=0
  const popover=typeof canvas.showPopover==='function'
  const modal=()=>document.querySelector('dialog[open]')
  function hide(){
   visible=false
   root.classList.remove('eye-active')
   cancelAnimationFrame(frame)
   canvas.style.visibility='hidden'
   if(popover&&canvas.matches(':popover-open'))canvas.hidePopover()
   ooze=null
  }
  // Native dialogs occupy the top layer, above ordinary fixed elements.
  function raise(){
   if(!visible)return
   if(!popover){if(modal())hide();return}
   if(canvas.matches(':popover-open'))canvas.hidePopover()
   canvas.showPopover()
  }
  const observer=new MutationObserver(raise)
  observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']})

  function draw(now){
   if(now>=hideAt){hide();return}
   const age=now-last
   const follow=age<90?1:Math.exp(-(age-90)/160)
   gaze.x+=(vx*follow-gaze.x)*.34
   gaze.y+=(vy*follow-gaze.y)*.34
   const phase=(now-blink)/175
   const open=phase>0&&phase<1?1-.91*Math.sin(phase*Math.PI):1
   if(phase>=1)blink=now+2200+Math.random()*3600
   if(now>=nextOoze&&!reduced.matches){
    ooze={start:now,duration:touch?1000:2650,mirror:Math.random()<.5?-1:1}
    nextOoze=now+5200+Math.random()*6000
   }
   const left=Math.round(x)-28,top=Math.round(y)-20
   eye.style.transform='translate3d('+left+'px,'+top+'px,0)'
   ctx.clearRect(0,0,56,68)
   ctx.save()
   ctx.translate(-left,-top)
   if(ooze){
    const progress=(now-ooze.start)/ooze.duration
    if(progress>=1||reduced.matches)ooze=null
    else drawOoze(ctx,x,y,progress,open,ooze.mirror,-gaze.x*ooze.mirror)
   }
   drawEye(ctx,x,y,gaze,reduced.matches?1:open,link,now<redUntil)
   ctx.restore()
   frame=requestAnimationFrame(draw)
  }

  function move(e){
   if(!e.isPrimary||!popover&&modal())return
   const now=performance.now()
   const finger=e.pointerType==='touch'
   const px=finger?Math.max(20,Math.min(innerWidth-20,e.clientX)):e.clientX
   const py=finger?e.clientY+(e.clientY<65?48:-48):e.clientY
   const dx=px-x,dy=py-y,d=Math.hypot(dx,dy)
   if(visible&&touch===finger&&d>0&&!reduced.matches){
    vx=dx/d*6
    vy=dy/d*2.6
   }else if(!visible||touch!==finger){
    vx=vy=gaze.x=gaze.y=0
   }
   x=px;y=py;last=now;touch=finger
   link=!!e.target.closest?.('a,button:not(:disabled)')
   hideAt=finger?now+1550:Infinity
   root.classList.toggle('eye-active',!finger)
   if(e.type==='pointerdown'&&e.button===0){
    blink=now+35
    redUntil=now+370
   }
   if(!visible){
    visible=true
    if(now>=redUntil)blink=now+1600
    nextOoze=now+(finger&&Math.random()<.25?470:3100)
    canvas.style.visibility='visible'
    raise()
    draw(now)
   }
  }
  function leave(e){if(!e.relatedTarget&&e.pointerType!=='touch')hide()}
  const listeners={pointermove:move,pointerdown:move,pointerout:leave,pointercancel:hide,blur:hide}
  for(const [type,handler] of Object.entries(listeners))window.addEventListener(type,handler)
  return ()=>{
   hide()
   observer.disconnect()
   for(const [type,handler] of Object.entries(listeners))window.removeEventListener(type,handler)
  }
 },[])
 return <div ref={ref} className="realm-eye" popover="manual" aria-hidden="true">
  <canvas width="112" height="136"/>
 </div>
}


