import {useState,useRef,useEffect} from 'react'
import {events} from '../content'
import {clamp} from '../motion'
import {useText,reduced} from '../locale'
import {tone} from '../sound'

export default function History(){
 const t=useText(),track=useRef(null)
 const touch=useRef(null)
 const [era,setEra]=useState(0)
 useEffect(()=>{
  if(reduced)return
  const scene=track.current
  function update(){
   const distance=scene.offsetHeight-innerHeight
   if(distance<=1||getComputedStyle(scene.firstElementChild).position!=='sticky')return
   const p=clamp(-scene.getBoundingClientRect().top/distance)
   scene.style.setProperty('--time',p)
   setEra(Math.min(events.length-1,Math.floor(p*events.length)))
  }
  update()
  window.addEventListener('scroll',update,{passive:true})
  window.addEventListener('resize',update)
  return ()=>{window.removeEventListener('scroll',update);window.removeEventListener('resize',update)}
 },[])
 function jump(index){
  const distance=track.current.offsetHeight-innerHeight
  if(!reduced&&distance>1&&getComputedStyle(track.current.firstElementChild).position==='sticky'){
   window.scrollTo({top:track.current.offsetTop+distance*(index+.5)/events.length,behavior:'instant'})
  }
  setEra(index)
  tone(180+index*60,.6)
 }
 function beginSwipe(e){
  touch.current=e.touches.length===1&&matchMedia('(pointer: coarse) and (max-width: 760px), (pointer: coarse) and (max-height: 500px)').matches
   ? e.touches[0] : null
 }
 function finishSwipe(e){
  const start=touch.current
  touch.current=null
  if(!start)return
  const dx=e.changedTouches[0].clientX-start.clientX
  const dy=e.changedTouches[0].clientY-start.clientY
  if(Math.abs(dx)<44||Math.abs(dx)<Math.abs(dy)*1.5)return
  const next=era+(dx<0?1:-1)
  if(next>=0&&next<events.length)jump(next)
 }
 return <section id="history" ref={track}>
  <div className="chronicle" onTouchStart={beginSwipe} onTouchEnd={finishSwipe} onTouchCancel={()=>{touch.current=null}}>
   <div className="dial" aria-hidden="true"/>
   <small>{t('I · History|壹 · 历史')}</small>
   <h2>{t('A broken chronology|断裂的编年史')}</h2>
   <div className="tabs">{events.map(([date],i)=><button key={date} aria-pressed={era===i} onClick={()=>jump(i)}>{t(date)}</button>)}</div>
   <article className="reveal" key={era} aria-live="polite"><h3>{t(events[era][1])}</h3>{t(events[era][2])}</article>
   <small className="swipe-note">{t('← Swipe through history →|← 左右滑动浏览历史 →')}</small>
   <a className="action" href="#timeline">{t('View full timeline|查看完整时间线')} <strong>⟶</strong></a>
  </div>
 </section>
}
