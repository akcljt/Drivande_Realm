export function particles(home,awake){
let frame
const sky=home.querySelector('canvas'),ctx=sky.getContext('2d')
const motes=Array.from({length:145},()=>[Math.random(),Math.random(),Math.random()*6.28])
let pointer=null
home.onpointermove=e=>{
 const box=sky.getBoundingClientRect()
 pointer=[e.clientX-box.left,e.clientY-box.top]
}
home.onpointerleave=()=>pointer=null
function drift(ms){
 const {clientWidth:w,clientHeight:h}=home
 if(sky.width!==w||sky.height!==h){sky.width=w;sky.height=h}
 ctx.clearRect(0,0,w,h)
 ctx.fillStyle=awake?'#ff8050':'#f6e8a5'
 for(const [u,v,p] of motes){
 let x=u*w+12*Math.sin(p+ms/3400),y=((v+1-ms*(1+p)/260000)%1+1)%1*h
 let size=.45+p/7
 if(pointer){
 const dx=pointer[0]-x,dy=pointer[1]-y,f=Math.max(0,1-Math.hypot(dx,dy)/140)
 x+=dx*f*.72;y+=dy*f*.72;size+=f*1.7
 }
 ctx.globalAlpha=.36+.29*Math.sin(ms/920+p)
 ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fill()
 }
 frame=requestAnimationFrame(drift)
}
frame=requestAnimationFrame(drift)
return ()=>{cancelAnimationFrame(frame);home.onpointermove=home.onpointerleave=null}
}