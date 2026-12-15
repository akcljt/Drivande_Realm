import {useContext,useEffect,useState} from 'react'
import {Locale,useText} from '../locale'
import {enableSound,toggleSound} from '../sound'
import Mark from './Mark'

const links={home:'Home|首页',history:'History|历史',atlas:'Countries|国度',people:'People|人物',organizations:'Organizations|组织'}

export default function Navbar(){
 const [sound,setSound]=useState(true)
 useEffect(enableSound,[])
 const {cn,toggleLanguage}=useContext(Locale),t=useText()
 const label=t(sound?'Sound on|声音开':'Sound off|声音关')
 return <header>
  <a className="brand" href="#home"><Mark/>Drivande Realm</a>
  <nav>{Object.entries(links).map(([id,text])=><a key={id} href={'#'+id}>{t(text)}</a>)}</nav>
  <div id="controls">
   <button id="sound" aria-label={label} aria-pressed={sound} onClick={()=>setSound(toggleSound())}>
    <i>{[6,13,21,10,17,7].map(h=><b key={h} style={{'--h':h+'px','--d':-h/12+'s'}}/>)}</i><span>{label}</span>
   </button>
   <button id="lang" onClick={toggleLanguage}>{cn?'中文 / EN':'EN / 中文'}</button>
  </div>
 </header>
}

