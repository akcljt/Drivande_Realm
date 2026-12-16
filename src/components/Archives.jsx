import {useState,useRef,useEffect} from 'react'
import {files,organizations} from '../content'
import {useText,reduced} from '../locale'
import institute from '../assets/images/National_Institute_of_Research.svg'
import {playDrawerSlide,playUnlock,playMapOpen,tone} from '../sound'
import Corruption from './Corruption'

const collections=[
 {id:'people',title:'Personnel files|人物档案',code:'DR',records:files},
 {id:'organizations',title:'Organizations|组织档案',code:'OR',records:organizations}
]

function useStamp(){
 const t=useText()
 return function stamp(record,code){
  if(code==='OR')return <b className="secret">{t('Secret|机密')}</b>
  if(record[3]==='nir')return <img className="institute" src={institute} alt={t('National Institute of Research|国家研究学院')}/>
  return <i aria-hidden="true"/>
 }
}

function Key(){
 return <svg className="key" viewBox="0 0 60 154" aria-hidden="true">
  <path fill="currentColor" d="M26 2h8v7h16v8h-5v7h5v9H34v64h-8z"/>
  <g fill="none" stroke="currentColor" strokeWidth="6">
   <path d="M20 86h20M21 94h18"/>
   <circle cx="30" cy="110" r="12"/>
   <circle cx="17" cy="123" r="12"/>
   <circle cx="43" cy="123" r="12"/>
   <circle cx="30" cy="136" r="12"/>
  </g>
  <path stroke="#fff0ba" strokeWidth="2" d="M28 3v80M36 12h12M21 85h18"/>
  <circle cx="30" cy="123" r="6" fill="#87ae89" stroke="#483016" strokeWidth="2"/>
 </svg>
}

export default function Archives(){
 const stamp=useStamp(),t=useText(),dialog=useRef(null)
 const [states,setStates]=useState(()=>[location.hash==='#people'?'open':'closed','closed'])
 const [selected,setSelected]=useState(null)
 const [requested,setRequested]=useState(false)
 const restricted=selected?.record[2].startsWith('[Requires ')
 const timers=useRef([])
 useEffect(()=>{
  const pending=timers.current
  return ()=>pending.forEach(clearTimeout)
 },[])
 function change(index,state){
  setStates(previous=>previous.map((value,i)=>i===index?state:value))
 }
 function toggle(index){
  if(states[index]==='unlocking')return
  if(states[index]==='open'){
   change(index,'closed')
   clearTimeout(timers.current[index])
   playDrawerSlide()
   return
  }
  playUnlock(reduced)
  change(index,reduced?'open':'unlocking')
  timers.current[index]=setTimeout(()=>{
   if(!reduced)change(index,'open')
   playDrawerSlide()
  },reduced?1040:1150)
 }
 function inspect(record,number,code){
  tone(110,.3,.08,'triangle')
  setRequested(false)
  setSelected({record,number,code})
  dialog.current.showModal()
 }
 return <section className="archives">
  <small>{t('III · The archive|叁 · 档案馆')}</small>
  <div className="cabinets">
   {collections.map(({id,title,code,records},index)=>
    <div id={id} className="cabinet" key={id}>

     <div className={'case '+states[index]} style={{'--count':records.length}}>
      <div className="box">
       <div className="tray" aria-hidden="true"/>
       {records.map((record,i)=>{
        const number=code+' — 00'+(i+1)
        const cult=record[3]==='cult'
        return <button key={number} className={cult?'folder cult':'folder'} disabled={states[index]!=='open'} style={{'--i':records.length-1-i}} onClick={()=>inspect(record,number,code)}>
         <span className="sheet"><span className="tab">{number}</span>
         <strong>{t(record[0])}</strong><span>{t(record[1])}</span>{stamp(record,code)}<span className="excerpt">{t(record[2])}</span>
         {cult&&<Corruption/>}</span>
        </button>
       })}
       <button className="front" aria-label={t(title)} aria-expanded={states[index]==='open'} aria-busy={states[index]==='unlocking'} onClick={()=>toggle(index)}>
        <span className="engraving" aria-hidden="true"/><span className="plate">{t(title)}</span><span className="lock" aria-hidden="true">
         <span className="barrel"/>
         <span className="tie"><span lang="zh-CN">{index?'组织':'人物'}</span></span>
         {states[index]==='unlocking'&&<Key/>}
        </span>
        <span className="instruction">{t(states[index]==='open'?'Close drawer|合上抽屉':states[index]==='unlocking'?'Unlocking…|开锁中…':'Unlock drawer|开启抽屉')}</span>
       </button>
      </div>
     </div>
    </div>)}
  </div>
  <dialog className={selected?.record[3]==='cult'?'infected':''} ref={dialog} aria-labelledby="record-title" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
   <button className="dismiss" aria-label={t('Close|关闭')} onClick={()=>dialog.current.close()}>×</button>
   {selected&&<div className="document">
    {selected.record[3]==='cult'&&<Corruption/>}
    {stamp(selected.record,selected.code)}
    <div className="record-type">{selected.number} · {t(selected.record[1])}</div>
    <h3 id="record-title">{t(selected.record[0])}</h3>
    <p>{t(selected.record[2])}</p>
    <button className="read" onClick={()=>{
     if(selected.record[4]==='agneta-rehn'){
      dialog.current.close()
      playMapOpen()
      location.hash='person/agneta-rehn'
     }else{setRequested(true);tone(245,.32)}
    }}>
     {t(restricted?'I have the Clearance|我拥有所需权限':'Read|查阅')}
    </button>
    <div role="status">{requested&&t(restricted?'Clearance verification is unavailable.|暂时无法核验权限。':'The full documents are not yet available.|完整文件尚未开放。')}</div>
   </div>}
  </dialog>
 </section>
}
