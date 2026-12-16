import {useEffect,useState} from 'react'
import Navbar from './components/Navbar'
import EyeCursor from './components/EyeCursor'
import Hero from './components/Hero'
import History from './components/History'
import Timeline from './components/Timeline'
import Dossier from './components/Dossier'
import Atlas from './components/Atlas'
import Archives from './components/Archives'
import {Locale,useText} from './locale'
import {scrollEffects} from './motion'

function Footer(){
 const t=useText()
 return <footer>Drivande Realm<a href="#home">{t('Back to top ↑|返回顶部 ↑')}</a></footer>
}

export default function App(){
 const [cn,setCN]=useState(false)
 useEffect(()=>{document.documentElement.lang=cn?'zh-CN':'en'},[cn])
 const [hash,setHash]=useState(()=>location.hash)
 const timeline=hash==='#timeline'
 const dossier=hash==='#person/agneta-rehn'
 useEffect(()=>{
  function navigate(){setHash(location.hash)}
  window.addEventListener('hashchange',navigate)
  return ()=>window.removeEventListener('hashchange',navigate)
 },[])
 useEffect(()=>{
  document.title=dossier?(cn?'雷恩博士 · Drivande Realm':'Dr. Agneta Rehn · Drivande Realm'):timeline?(cn?'世界编年史 · Drivande Realm':'World History · Drivande Realm'):'Drivande Realm'
 },[timeline,dossier,cn])
 useEffect(()=>{
  const target=document.getElementById(location.hash.slice(1))
  target?.scrollIntoView({behavior:'instant'})
  if(timeline||dossier)target?.focus({preventScroll:true})
  return scrollEffects()
 },[timeline,dossier])
 return <Locale.Provider value={{cn,toggleLanguage:()=>setCN(!cn)}}>
  <svg width="0" height="0" style={{position:'absolute'}} aria-hidden="true">
   <filter id="emblem" colorInterpolationFilters="sRGB">
    <feComponentTransfer in="SourceAlpha" result="lines"><feFuncA type="linear" slope="2.7"/></feComponentTransfer>
    <feFlood floodColor="#e4cd98"/><feComposite in2="lines" operator="in"/>
   </filter>
   <filter id="ink" colorInterpolationFilters="sRGB">
    <feMorphology operator="dilate" radius="1" in="SourceAlpha"/>
    <feComponentTransfer result="mask"><feFuncA type="linear" slope="3"/></feComponentTransfer>
    <feFlood floodColor="#cceaba"/><feComposite in2="mask" operator="in"/>
   </filter>
  </svg>
  <div className="reading" aria-hidden="true"/>
  <Navbar/>
  <main><canvas className="stars" aria-hidden="true"/>
   {dossier?<Dossier/>:timeline?<Timeline/>:<><Hero/><History/><Atlas/><Archives/></>}
  </main>
  <Footer/>
  <EyeCursor/>
 </Locale.Provider>
}


