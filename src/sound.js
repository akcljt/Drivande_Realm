let audio,master,sound=false
export function tone(freq,duration=.12,gain=.05,type='sine',delay=0){
 if(!sound)return
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay
 o.type=type;o.frequency.value=freq;o.connect(g).connect(master)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.start(t);o.stop(t+duration)
}
export function signal(awake){[220,330,294,440,247,65].slice(0,awake?6:5).forEach((n,i)=>tone(n,2,.1,'sine',i*.25))}
export function toggleSound(){
 if(!audio){audio=new AudioContext();master=audio.createGain();master.connect(audio.destination)}
 audio.resume();sound=!sound;master.gain.value=sound?.6:0
 if(sound)signal(false)
 return sound
}