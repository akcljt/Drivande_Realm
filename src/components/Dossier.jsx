import {useRef,useState} from 'react'
import {useText} from '../locale'
import {words} from '../content'
import {evidence} from '../rehn'
import {playMapOpen,tone} from '../sound'
import seal from '../assets/images/National_Institute_of_Research.svg'
import map from '../assets/images/atlas.png'
import './dossier.css'

export default function Dossier(){
 const t=useText(),viewer=useRef(null),drag=useRef(null),swipe=useRef(null)
 const [page,setPage]=useState(0)
 const [item,setItem]=useState(null)
 const [flipped,flip]=useState(false)
 const [opened,unseal]=useState(false)
 const [revealed,reveal]=useState(false)
 const [zoom,setZoom]=useState(false)
 const [moved,move]=useState(false)
 const [seen,mark]=useState([])
 const data=evidence[item]
 const day=t('Day 192|第一百九十二天')
 const institute=t('National Institute of Research|国家研究学院')
 function inspect(id,closure=false){
  setItem(id)
  flip(false)
  setZoom(false)
  mark(ids=>ids.includes(id)?ids:[...ids,id])
  playMapOpen()
  viewer.current.showModal()
  viewer.current.scrollTop=0
  if(closure)requestAnimationFrame(()=>viewer.current?.querySelector('.closure')?.focus())
 }
 function turn(n){
  if(n!==page){setPage(n);playMapOpen()}
 }
 function startDrag(e){
  const card=e.currentTarget
  delete card.dataset.dragged
  if(e.button!==0||e.pointerType==='touch'||window.innerWidth<=800)return
  card.setPointerCapture(e.pointerId)
  const bounds=card.parentElement.getBoundingClientRect()
  const rect=card.getBoundingClientRect()
  drag.current={card,x:e.clientX,y:e.clientY,dx:parseFloat(card.style.left)||0,dy:parseFloat(card.style.top)||0,
   minX:bounds.left-rect.left,maxX:bounds.right-rect.right,
   minY:bounds.top-rect.top,maxY:bounds.bottom-rect.bottom,active:false}
 }
 function dragCard(e){
  const d=drag.current
  if(!d||d.card!==e.currentTarget)return
  const x=e.clientX-d.x,y=e.clientY-d.y
  if(!d.active&&Math.hypot(x,y)<6)return
  d.active=true
  d.card.style.left=d.dx+Math.max(d.minX,Math.min(d.maxX,x))+'px'
  d.card.style.top=d.dy+Math.max(d.minY,Math.min(d.maxY,y))+'px'
  move(true)
 }
 function reset(){
  document.querySelectorAll('.folio .loose').forEach(el=>{el.style.left='';el.style.top=''})
  move(false)
  playMapOpen()
 }
 function card(id){
  return {
   'aria-label':t(evidence[id].title),onPointerDown:startDrag,onPointerMove:dragCard,
   onLostPointerCapture:()=>{if(drag.current?.active)drag.current.card.dataset.dragged='yes';drag.current=null},
   onClick:e=>{
    if(e.detail&&e.currentTarget.dataset.dragged){delete e.currentTarget.dataset.dragged;return}
    inspect(id)
   }
  }
 }
 function swipeStart(e){
  swipe.current=e.touches.length===1?e.touches[0]:null
 }
 function swipeEnd(e){
  const start=swipe.current
  if(!start)return
  const dx=e.changedTouches[0].clientX-start.clientX
  const dy=e.changedTouches[0].clientY-start.clientY
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)turn(dx<0?1:0)
 }
 return <section id="person/agneta-rehn" className="rehn" tabIndex={-1} aria-label={t('Dr. Agneta Rehn|阿格内塔·雷恩博士')}>
  <div className="desk-tools">
   <a href="#people" onClick={playMapOpen}>← {t('Personnel files|人物档案')}</a>
   <span>DR — 001  / {seen.length} {t('of 6 examined|／ 6 已查阅')}</span>
   <button disabled={!moved} onClick={reset}>↺ {t('Reset desk|整理桌面')}</button>
  </div>
  <div className="folio-tabs">{['I · Personnel|壹 · 人事','II · Evidence|贰 · 物证'].map((name,i)=>
   <button key={name} aria-pressed={i===page} onClick={()=>turn(i)}>{t(name)}</button>)}</div>
  <div className="folio" data-page={page} onTouchStart={swipeStart} onTouchEnd={swipeEnd}>
   <div className="leaf left-leaf">
    <div className="paper">
     <button className="register" onClick={()=>inspect('record')}>
      <img src={seal} alt=""/>
      <span>{institute}</span>
      <b>{t('Personnel record|人事档案')}</b>
      <span>DR — 001  ·  N.I.R.</span>
     </button>
     <div className="identity">
      <h1>{t('Dr. Agneta Rehn|阿格内塔·雷恩博士')}</h1>
      <span>{t('Researcher|研究员')}</span>
      <span>{t('File closed|封存日期')} · {day}</span>
      <b>{t('Deceased|已故')}</b>
     </div>
     <button className="mount loose" {...card('photo')}>
      <span>{t('Print missing|照片缺失')}</span><em>A. Rehn</em>
     </button>
     <button className="entry" onClick={()=>inspect('record')}>
      <b>{t('Research assignment|研究任务')}</b>
      {t('Witness interviews and photographic evidence from Tumbledown Forest.|倾覆林事件目击者访谈与影像证据调查。')}
      <span className="report-link">{t('Read full personnel report|查阅完整人事报告')} →</span>
     </button>
     <button className="signature" onClick={()=>inspect('note')}>Agneta Rehn</button>
     <span className="leaf-no">01 / 02</span>
    </div>
   </div>
   <div className="leaf right-leaf">
    <div className="paper">
     <div className="attachments">{t('Enclosures|附件清单')} <span>N.I.R. / 001</span></div>
     <button className="receipt" onClick={()=>inspect('receipt')}>{t('Receipt|回执')} 193</button>
     <button className="loose chart-print" {...card('map')}>
      <img src={map} draggable="false" alt=""/>
      <span>{t('Fig. 1 Springfall · Hour 0|图一 春降 · 零时')}</span>
     </button>
     <button className="loose script-page" {...card('note')}>
      <b>{t('Personal notes|私人笔记')}</b>
      {t(words[0])} {t(words[1])}
     </button>
     <button className={'loose envelope'+(opened?' broken':'')} {...card('letter')}>
      <span>{t('For Casimir|致卡曦米尔')}</span>
      <img src={seal} alt="" draggable="false"/>
     </button>
     <span className="leaf-no">02 / 02</span>
    </div>
   </div>
  </div>
  <div className="desk-help">
   <span>{t('Drag the papers to look underneath. Click an item to inspect it.|拖动纸张查看下方的物件，点击即可细读。')}</span>
   <span>{t('Swipe to turn the page. Tap an item to inspect it.|左右滑动翻页，轻触物件查看。')}</span>
  </div>
  <dialog className={item==='record'?'reader report':'reader'} ref={viewer} aria-labelledby="evidence-title" onClick={e=>{if(e.target===viewer.current)viewer.current.close()}}>
   <button className="put-back" onClick={()=>viewer.current.close()} aria-label={t('Put back|放回')}>×</button>
   {data&&<div className="reading-paper">
    <span>N.I.R.  /  DR — 001</span>
    <h2 id="evidence-title">{t(data.title)}</h2>
    {item==='photo'&&<div className="photo-side" key={String(flipped)}>{t(flipped?data.back:data.text)}</div>}
    {item==='map'&&<div className="map-window"><img alt={t(data.title)} src={map} className={zoom?'enlarged':''}/></div>}
    {item==='letter'&&!opened?<button className="wax" onClick={()=>{unseal(true);tone(95,.25,.14,'triangle');playMapOpen()}}>
     <img src={seal} alt=""/>{t('Break the seal|拆开火漆封印')}</button>:
     item!=='photo'&&item!=='record'&&<p>{t(data.text)}</p>}
    {item==='record'&&<article>
     <div className="report-id"><img src={seal} alt=""/><div><strong>{t('Dr. Agneta Rehn|阿格内塔·雷恩博士')}</strong>{institute}</div></div>
     {data.sections.map(({title,paragraphs},i)=><div key={title}>
      <h3>{String(i+1).padStart(2,'0')} / {t(title)}</h3>
      {paragraphs.map(line=><p key={line}>{t(line)}</p>)}
     </div>)}
     <h3>{t('Activity log|活动记录')}</h3>
     <dl>{data.log.map(([date,event])=><div key={date}><dt>{t(date)}</dt><dd>{t(event)}</dd></div>)}</dl>
     <h3 className="closure" tabIndex={-1}>{day} · {t('File closure|档案封存')}</h3>
     <p>{t(data.text)}</p>
     <button className="redaction" aria-pressed={revealed} onClick={()=>{reveal(!revealed);playMapOpen()}}>
      {revealed?t(data.hidden):t('Reveal redacted line|查看涂黑的内容')}</button>
    </article>}
    {item==='photo'&&<button className="inspect-action" onClick={()=>{flip(!flipped);playMapOpen()}}>↻ {t('Turn over|翻面')}</button>}
    {item==='map'&&<button className="inspect-action" onClick={()=>setZoom(!zoom)}>{t(zoom?'Zoom out|缩小':'Zoom in|放大')}</button>}
    {item==='note'&&<div className="hand">{words.map(line=><p key={line}>{t(line)}</p>)}</div>}
    {item==='letter'&&opened&&<div className="hand"><p>{t(data.body)}</p><p>{t(data.end)}</p>A. Rehn</div>}
    {item==='receipt'&&<><p>{t(data.body)}</p><button className="inspect-action" onClick={()=>inspect('record',true)}>{t('Compare with file closure|核对封存记录')} →</button></>}
   </div>}
  </dialog>
 </section>
}
