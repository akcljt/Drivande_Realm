import {useState,useRef,useEffect} from 'react'
import {events} from '../content'
import {clamp} from '../motion'
import {useText,reduced} from '../locale'
import {tone} from '../sound'

export default function History(){
 const t=useText(),track=useRef(null)
 const [era,setEra]=useState(0)
 useEffect(()=>{
  if(reduced)return
  const scene=track.current
  function update(){
   const distance=scene.offsetHeight-innerHeight
   if(distance<=1)return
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
  if(!reduced&&distance>1){
   window.scrollTo({top:track.current.offsetTop+distance*(index+.5)/events.length,behavior:'instant'})
  }
  setEra(index)
  tone(180+index*60,.6)
 }
 return <section id="history" ref={track}>
  <div className="chronicle">
   <div className="dial" aria-hidden="true"/>
   <small>{t('I · History|壹 · 历史')}</small>
   <h2>{t('A broken chronology|断裂的编年史')}</h2>
   <div className="tabs">{events.map(([date],i)=><button key={date} aria-pressed={era===i} onClick={()=>jump(i)}>{t(date)}</button>)}</div>
   <article className="reveal" key={era} aria-live="polite"><h3>{t(events[era][1])}</h3>{t(events[era][2])}</article>
  </div>
 </section>
}
