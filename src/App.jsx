import {useEffect,useState} from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import History from './components/History'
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
 useEffect(scrollEffects,[])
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
  <main><canvas className="stars" aria-hidden="true"/><Hero/><History/><Atlas/><Archives/></main>
  <Footer/>
 </Locale.Provider>
}


