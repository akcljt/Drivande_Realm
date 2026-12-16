import unlockUrl from './assets/unlock.mp3'
// adammusic18, Dresser Drawer Closing (CC0), https://freesound.org/people/adammusic18/sounds/208876/
import closeUrl from './assets/drawer-close.mp3'
// hanasmusic, Fountainpen_Write_1_Texture (CC0), https://freesound.org/people/hanasmusic/sounds/841413/
import penUrl from './assets/fountain-pen.mp3'
// OwlStorm, Page Turn (1) (CC0), https://freesound.org/people/OwlStorm/sounds/151220/
import mapUrl from './assets/page-turn.mp3'

let audio,master,unlockBuffer,closeBuffer,penBuffer,mapBuffer,sound=true
function startAudio(){
 if(!audio){
  audio=new AudioContext()
  master=audio.createGain()
  master.gain.value=.6
  master.connect(audio.destination)
  fetch(mapUrl)
   .then(response=>response.arrayBuffer())
   .then(data=>audio.decodeAudioData(data))
   .then(buffer=>{mapBuffer=buffer})
   .catch(error=>console.warn('Could not load map audio',error))
  fetch(closeUrl)
   .then(response=>response.arrayBuffer())
   .then(data=>audio.decodeAudioData(data))
   .then(buffer=>{closeBuffer=buffer})
   .catch(error=>console.warn('Could not load drawer closing audio',error))
  fetch(penUrl)
   .then(response=>response.arrayBuffer())
   .then(data=>audio.decodeAudioData(data))
   .then(buffer=>{penBuffer=buffer})
   .catch(error=>console.warn('Could not load pen audio',error))
  fetch(unlockUrl)
   .then(response=>response.arrayBuffer())
   .then(data=>audio.decodeAudioData(data))
   .then(buffer=>{unlockBuffer=buffer})
   .catch(error=>console.warn('Could not load drawer audio',error))
 }
 if(audio.state==='suspended')audio.resume()
}

export function writeLine(){
 if(!sound||!penBuffer||audio.state!=='running')return
 const source=audio.createBufferSource()
 const level=audio.createGain()
 source.buffer=penBuffer
 source.loop=true
 source.playbackRate.value=.94+Math.random()*.1
 source.connect(level).connect(master)
 level.gain.setValueAtTime(0,audio.currentTime)
 level.gain.linearRampToValueAtTime(.48,audio.currentTime+.045)
 source.start(0,Math.random()*.9)
 return ()=>{
  level.gain.setTargetAtTime(0,audio.currentTime,.018)
  source.stop(audio.currentTime+.1)
 }
}

// Breviceps, "Unlock the door (2)" (CC0) https://freesound.org/people/Breviceps/sounds/458406/
// Use the first turn only. The later key movements overlap the drawer slide.
export function playUnlock(immediate=false){
 if(!sound||!unlockBuffer)return
 const source=audio.createBufferSource()
 const level=audio.createGain()
 source.buffer=unlockBuffer
 source.connect(level).connect(master)
 const start=audio.currentTime+(immediate?0:.08)
 level.gain.setValueAtTime(.52,start)
 level.gain.setValueAtTime(.52,start+.91)
 level.gain.linearRampToValueAtTime(0,start+1.04)
 source.start(start,0,1.04)
}

export function playMapOpen(){
 if(!sound||!mapBuffer||audio.state!=='running')return
 const source=audio.createBufferSource()
 const level=audio.createGain()
 level.gain.value=.55
 source.buffer=mapBuffer
 source.connect(level).connect(master)
 source.start()
}

export function playDrawerSlide(){
 if(!sound||!closeBuffer)return
 const source=audio.createBufferSource()
 source.buffer=closeBuffer
 source.connect(master)
 source.start()
}

export function enableSound(){
 if(sound)startAudio()
 function activate(event){
  if(sound && audio?.state!=='running' && !event.target.closest?.('#sound'))startAudio()
 }
 const events=['pointerdown','keydown','click']
 events.forEach(type=>window.addEventListener(type,activate,true))
 return ()=>events.forEach(type=>window.removeEventListener(type,activate,true))
}
export function tone(freq,duration=.12,gain=.05,type='sine',delay=0){
 if(!sound||!audio)return
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay
 o.type=type;o.frequency.value=freq;o.connect(g).connect(master)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.start(t);o.stop(t+duration)
}
export function signal(awake){[220,330,294,440,247,65].slice(0,awake?6:5).forEach((n,i)=>tone(n,2,.1,'sine',i*.25))}
export function toggleSound(){
 sound=!sound
 if(sound)startAudio()
 if(master)master.gain.value=sound ? .6 : 0
 if(sound)signal(false)
 return sound
}
