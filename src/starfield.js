// A second, distant layer of stars. Depth controls parallax during scrolling.
export function starfield(canvas){
 const ctx=canvas.getContext('2d')
 const stars=Array.from({length:165},()=>({
  x:Math.random(),y:Math.random(),depth:.25+Math.random()*.75
 }))
 let frame,last=0,pointer=null
 function move(e){pointer=[e.clientX,e.clientY]}
 function leave(){pointer=null}
 function paint(now){
  frame=requestAnimationFrame(paint)
  if(scrollY<40||now-last<33)return
  last=now
  const w=innerWidth,h=innerHeight
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  ctx.clearRect(0,0,w,h)
  const near=[]
  for(const star of stars){
   const {depth,x,y}=star
   const px=x*w+Math.sin(now*.00022+y*50)*14
   const py=((y*h-(scrollY*.19+now*.006)*depth)%h+h)%h
   ctx.fillStyle=depth>.7?'#efd29c':'#b1eac8'
   ctx.globalAlpha=depth*(.48+.32*Math.sin(now*.001+x*60))
   ctx.beginPath()
   ctx.arc(px,py,.35+depth,0,Math.PI*2)
   ctx.fill()
   if(pointer&&Math.hypot(px-pointer[0],py-pointer[1])<135)near.push([px,py])
  }
  ctx.strokeStyle='#e6c98b'
  ctx.lineWidth=.7
  for(const [i,[x,y]] of near.entries()){
   const [a,b]=near[i+1]||pointer
   ctx.globalAlpha=.45*Math.max(0,1-Math.hypot(x-a,y-b)/150)
   ctx.beginPath()
   ctx.moveTo(x,y)
   ctx.lineTo(a,b)
   ctx.stroke()
  }
 }
 frame=requestAnimationFrame(paint)
 window.addEventListener('pointermove',move)
 document.addEventListener('pointerleave',leave)
 return ()=>{
  cancelAnimationFrame(frame)
  window.removeEventListener('pointermove',move)
  document.removeEventListener('pointerleave',leave)
 }
}
