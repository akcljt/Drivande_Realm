import {useEffect,useState,useRef,useLayoutEffect} from 'react'
import {useText,reduced} from '../locale'
import {words} from '../content'
import {revealInk} from '../ink'
import {signal} from '../sound'
import {particles} from '../particles'
import Mark from './Mark'

const QUOTE_PAUSE_MS = 1000 // Pause after each handwritten quote, in milliseconds.

function Rings(){
 return <svg viewBox="0 0 600 600" fill="none" stroke="#dbc183" aria-hidden="true">
  <circle cx="300" cy="300" r="276" opacity=".45"/>
  <circle cx="300" cy="300" r="259" strokeWidth="7" strokeDasharray="1 5.78" opacity=".65"/>
  <g className="spin">{Array.from({length:60},(_,i)=>
   <g key={i} transform={'rotate('+i*6+' 300 300)'}>
    <path d={'M300 34v'+(i%5?10:25)}/>
    {i%5===0&&<><path fill="#13291c" d="M300 10l7 14-7 14-7-14Z"/><circle cx="300" cy="24" r="2" fill="#ebd9ab"/></>}
   </g>)}</g>
  <g className="spin reverse" opacity=".55"><circle cx="300" cy="300" r="229"/><circle cx="300" cy="300" r="222" strokeDasharray="2 8"/>
   <path d="M300 70 519 371 165 486 300 70 435 486 81 371Z" opacity=".38"/></g>
  <circle cx="300" cy="300" r="204" opacity=".5"/>
 </svg>
}

export default function Hero(){
 const home=useRef(null),writing=useRef(null),t=useText()
 const [awake,setAwake]=useState(false),[line,setLine]=useState(0)
 const [restart,replay]=useState(0)
 const quote=t(awake?'Do you fear Them? No, you should embrace them with open arms. They are the Truth!|你害怕祂们吗？不，你应该欢迎祂们。祂们才是真理！':words[line])
 useEffect(()=>{
  if(!reduced)return particles(home.current,awake)
 },[awake])
 useLayoutEffect(()=>{
  if(reduced)return
  return revealInk(writing.current.firstElementChild,QUOTE_PAUSE_MS,()=>{
   if(!awake&&line<words.length-1)setLine(line+1)
  })
 },[quote,line,awake,restart])
 function toggle(){setAwake(!awake);signal(!awake)}
 return <div id="home" ref={home}>
  <canvas aria-hidden="true"/>
  <div className="intro">
   <small>{t('The surviving archives|幸存档案')}</small>
   <h1>Drivande <span>Realm</span></h1>
   <div className="transmission"><button id="quote" ref={writing} onClick={()=>awake?toggle():setLine((line+1)%words.length)}><span>{quote}</span></button></div>
   <small id="credit"><span>{awake?'— ▓▓▓▓▓▓':'— Dr. Agneta Rehn'}</span><span>{awake?'??':'0'+(line+1)} / 06</span>
    <button aria-label={t('Replay|重播')} onClick={()=>{setAwake(false);setLine(0);replay(restart+1)}}>↻</button>
   </small>
   <a className="action" href="#history">{t('Enter the archive|进入档案馆')}<strong>⟶</strong></a>
  </div>
  <button id="seal" aria-pressed={awake} onClick={toggle}>
   <Rings/><Mark/>
   <small id="hint">{t(awake?'◇ Close the seal|◇ 封印':'✧ Touch the seal|✧ 触碰印记')}</small>
  </button>
  <a href="#history" id="bottom" className="label">{t('↓ Scroll to explore|↓ 向下探索')}</a>
 </div>
}

