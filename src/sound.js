import unlockUrl from './assets/unlock.mp3'

let audio,master,unlockBuffer,sound=true
function startAudio(){
 if(!audio){
  audio=new AudioContext()
  master=audio.createGain()
  master.gain.value=.6
  master.connect(audio.destination)
  fetch(unlockUrl)
   .then(response=>response.arrayBuffer())
   .then(data=>audio.decodeAudioData(data))
   .then(buffer=>{unlockBuffer=buffer})
   .catch(error=>console.warn('Could not load drawer audio',error))
 }
 if(audio.state==='suspended')audio.resume()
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
