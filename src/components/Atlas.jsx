import {useState,useRef} from 'react'
import {lands} from '../content'
import {useText,reduced} from '../locale'
import {tone} from '../sound'
import map from '../assets/images/atlas.png'

const emblems=import.meta.glob('../assets/images/*.png',{eager:true,import:'default'})
const point=i=>[lands[i][1]*12,lands[i][2]*9]

export default function Atlas(){
 const t=useText(),chart=useRef(null)
 const [place,select]=useState(0),[lens,setLens]=useState(false)
 const [origin,setOrigin]=useState(2)
 const name=lands[place][0]
 const [x,y]=point(place),[a,b]=point(origin)
 function travel(i){
  if(i!==place){setOrigin(place);select(i)}
  const note=[261.63,293.66,329.63,392,440][i]
  tone(note/2,1.4,.08)
  tone(note,1.2,.06,'sine',.13)
  tone(note*1.5,1.8,.04,'sine',.35)
 }
 function move(e){
  if(reduced&&!lens)return
  const box=chart.current.getBoundingClientRect()
  chart.current.style.setProperty('--mx',100*(e.clientX-box.left)/box.width+'%')
  chart.current.style.setProperty('--my',100*(e.clientY-box.top)/box.height+'%')
 }
 return <section id="atlas">
  <small>{t('II · Countries|贰 · 国度')}</small>
  <h2>{t('Atlas of the Realm|世界地图')}</h2>
  <div className="chart">
   <div className="meridian" aria-hidden="true"/>
   <div id="map" ref={chart} onPointerMove={move} onPointerDown={move}>
    <img src={map} width="1448" height="1086" alt={t('World map|世界地图')}/>
    <svg className="route" viewBox="0 0 1200 900" aria-hidden="true" key={place}>
     <path pathLength="1" d={'M'+a+' '+b+' Q'+((x+a)/2+140)+' '+((y+b)/2-160)+' '+x+' '+y}/>
     <circle cx={x} cy={y} r="63"/>
    </svg>
    {lands.map(([country,left,top],i)=><button key={country} style={{left:left+'%',top:top+'%'}} aria-pressed={place===i} onClick={()=>travel(i)}>{country.replace('_',' ')}</button>)}
    {lens&&<div className="lens" aria-hidden="true"/>}
   </div>
  </div>
  <div id="country" aria-live="polite">
   <button aria-label={t('Previous country|上一个国度')} onClick={()=>travel((place+lands.length-1)%lands.length)}>←</button>
   <img key={name} alt="" src={emblems['../assets/images/'+name+'.png']}/>{name.replace('_',' ')}
   <button aria-label={t('Next country|下一个国度')} onClick={()=>travel((place+1)%lands.length)}>→</button>
  </div>
  <button className="action" aria-pressed={lens} onClick={()=>setLens(!lens)}>{t(lens?'Put away lens|收起放大镜':'Inspect map ⌕|放大地图 ⌕')}</button>
 </section>
}
