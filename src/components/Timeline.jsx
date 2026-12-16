import {useLayoutEffect,useRef} from 'react'
import {fullTimeline} from '../content'
import {useText} from '../locale'
import './timeline.css'

// Convert both calendars to Old Age years. Today has no fixed date.
const epoch=4328
function yearOf(label){
 const [date]=label.split('|')
 if(date==='Hour 0')return epoch
 const day=date.match(/^Day (\d+)/)
 if(day)return epoch+Number(day[1])/365
 const year=date.match(/^Year (\d+)/)
 if(year)return Number(year[1])+(date.includes('N.A.')?epoch-1:0)
 return null
}

export default function Timeline(){
 const t=useText()
 const list=useRef(null)
 useLayoutEffect(()=>{
  const root=list.current
  const entries=[...root.querySelectorAll('.event-copy')]
  // Keep a common baseline so wrapping a longer description can't invert two intervals.
  function measure(){
   const tallest=Math.max(0,...entries.map(node=>node.offsetHeight))
   root.style.setProperty('--entry-height',tallest+'px')
  }
  measure()
  const observer=new ResizeObserver(measure)
  entries.forEach(node=>observer.observe(node))
  return ()=>observer.disconnect()
 },[])
 return <section id="timeline" tabIndex={-1} aria-labelledby="timeline-title">
  <a className="label" href="#history">{t('← Back to history|← 返回历史概览')}</a>
  <h1 id="timeline-title">{t('World History|世界编年史')}</h1>
  <p>{t('Recorded History of the Drivande Realm|追惘境界有记载的历史')}</p>
  <ol ref={list}>
   {fullTimeline.map(([date,title,entry],index)=>{
    const current=yearOf(date)
    const next=yearOf(fullTimeline[index+1]?.[0]??'')
    const years=current===null||next===null?0:Math.max(0,next-current)
    const gap=years>=500
    const spacing=Math.round(34*Math.log1p(years))
    const count=Math.floor(years).toLocaleString('en-US')
    return <li key={date} className={gap?'time-break':''} style={{'--interval':spacing+'px'}}>
     <div className="event-copy">
      <small>{t(date)}</small>
      <h2>{t(title)}</h2>
      <p>{t(entry)}</p>
     </div>
     {gap&&<span className="elapsed">{t(`${count} years later|${count} 年后`)}</span>}
    </li>
   })}
  </ol>
  <a className="action" href="#atlas">{t('Explore the atlas|探索世界地图')} <strong>⟶</strong></a>
 </section>
}
