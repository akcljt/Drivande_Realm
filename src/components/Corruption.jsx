import {useEffect,useRef} from 'react'
import {reduced} from '../locale'
import {paintCorruption} from './tendrils'
import './corruption.css'

export default function Corruption(){
 const layer=useRef(null)
 useEffect(()=>{
  const canvas=layer.current
  const host=canvas.closest('.cult,dialog')
  const dialog=host.tagName==='DIALOG'
  const ctx=canvas.getContext('2d')
  let frame,start,last=0
  function draw(now){
   frame=null
   if(!host.matches(dialog?'[open]':':hover,:focus-visible')||!host.getClientRects().length)return
   start??=now
   if(now-last>=30||reduced||now===start){
    const w=canvas.clientWidth,h=canvas.clientHeight
    const ratio=Math.min(2,devicePixelRatio)
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
     canvas.width=Math.round(w*ratio)
     canvas.height=Math.round(h*ratio)
    }
    ctx.setTransform(ratio,0,0,ratio,0,0)
    ctx.clearRect(0,0,w,h)
    paintCorruption(ctx,w,h,reduced?2.4:(now-start)/1000,dialog)
    last=now
   }
   if(!reduced)frame=requestAnimationFrame(draw)
  }
  function begin(){
   if(frame==null){
    start=null
    frame=requestAnimationFrame(draw)
   }
  }
  const size=new ResizeObserver(begin)
  size.observe(canvas)
  host.addEventListener('pointerenter',begin)
  host.addEventListener('focus',begin)
  begin()
  return ()=>{
   size.disconnect()
   cancelAnimationFrame(frame)
   host.removeEventListener('pointerenter',begin)
   host.removeEventListener('focus',begin)
  }
 },[])
 return <canvas ref={layer} className="corruption" aria-hidden="true"/>
}
