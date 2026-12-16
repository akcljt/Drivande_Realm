const {sin,cos,pow,PI}=Math
const clamp=n=>Math.max(0,Math.min(1,n))

// Local x runs inward from the paper edge. The first bend passes behind
// the sheet, then the arm hooks over the corner and runs along the face.
function spine(t,reach,depth,thickness,growth){
 const flex=sin(t*1.7)
 const bend=depth*(1+.09*flex)
 const knots=[
  [28,78],[-bend*.68,86],[-bend,68],[-bend,45],
  [-bend,16],[-22,-14+flex*5],[6,-6],
  [reach*.32,6+flex*4],[reach*.48,4-flex*3],[reach*.69,-3],
  [reach*.96,-13+flex*6],[reach+12,6],[reach-2,10],
  [reach-16,14],[reach-17,1+flex*5],[reach-9,4+flex*4]
 ]
 const points=[]
 for(let i=0;i<=90;i++){
  const u=i/90
  const k=Math.min(4.99999,u*growth*5)
  const j=Math.floor(k)*3
  const v=k-j/3,w=1-v
  const [a,b,c,d]=knots.slice(j,j+4)
  const coord=n=>w*w*w*a[n]+3*w*w*v*b[n]+3*w*v*v*c[n]+v*v*v*d[n]
  const slope=n=>w*w*(b[n]-a[n])+2*w*v*(c[n]-b[n])+v*v*(d[n]-c[n])
  const angle=Math.atan2(slope(1),slope(0))
  const radius=thickness*pow(1-u,1.08)*(1+.065*sin(u*26-t*3))+.32
  points.push({x:coord(0),y:coord(1),angle,radius,nx:-sin(angle),ny:cos(angle)})
 }
 return points
}
function skin(ctx,points){
 // Narrow longitudinal strips wrap the light and shadow around the body.
 const bands=[
  [-1,'#090c12'],[-.94,'#55716c'],[-.87,'#22423f'],[-.71,'#112c2e'],
  [-.55,'#14292b'],[-.39,'#0a1a21'],[-.15,'#141724'],[.09,'#262234'],
  [.28,'#343448'],[.45,'#3c555e'],[.57,'#538886'],[.64,'#88af99'],
  [.69,'#37645e'],[.79,'#193236'],[.92,'#0c141b'],[1,'#050c13']
 ]
 for(let i=1;i<bands.length;i++){
  const edge=bands[i][0]
  ctx.beginPath()
  for(const p of points){
   const r=p.radius*(bands[i-1][0]-.03)-.36
   ctx.lineTo(p.x+p.nx*r,p.y+p.ny*r)
  }
  for(let j=points.length-1;j>=0;j--){
   const p=points[j],r=p.radius*edge+.36
   ctx.lineTo(p.x+p.nx*r,p.y+p.ny*r)
  }
  ctx.fillStyle=bands[i][1]
  ctx.fill()
 }
}

function suckers(ctx,points,t){
 for(let i=4;i<79;i+=Math.max(2,Math.round(points[i].radius*.32))){
  const p=points[i]
  const twist=-.48+.39*sin(i*.096-t*1.45)
  for(const lane of [-1,1]){
   const offset=twist+lane*.28
   const size=p.radius*.31
   ctx.save()
   ctx.translate(p.x+p.nx*p.radius*offset,p.y+p.ny*p.radius*offset)
   ctx.rotate(p.angle)
   ctx.scale(size,size*Math.max(.36,1-offset*offset))
   const rim=ctx.createRadialGradient(-.14,-.14,.08,0,0,1)
   for(const [stop,color] of [[0,'#030710'],[.44,'#270f25'],[.58,'#996580'],[.74,'#d9b6aa'],[.9,'#795761'],[1,'#241927']])rim.addColorStop(stop,color)
   ctx.fillStyle=rim
   ctx.beginPath()
   ctx.arc(0,0,1,0,2*PI)
   ctx.fill()
   ctx.restore()
  }
 }
}

function arm(ctx,t,reach,depth,thickness,growth){
 ctx.save()
 const points=spine(t,reach,depth,thickness,growth)
 // Hide the root behind the vertical edge, leaving the returning tip visible.
 ctx.beginPath()
 ctx.rect(-120,-100,reach+180,225)
 ctx.rect(0,32,reach+50,85)
 ctx.clip('evenodd')
 skin(ctx,points)
 suckers(ctx,points,t)
 // Scattered wet highlights travel around the outer ridge.
 for(let i=1;i<78;i++){
  const p=points[i],r=p.radius*(.48+.31*sin(i*7.31+t*.2))
  ctx.fillStyle='rgba(184,244,216,'+(.32+.29*sin(i*.42-t*2))+')'
  ctx.beginPath()
  ctx.arc(p.x+p.nx*r,p.y+p.ny*r,.21+.05*p.radius*Math.abs(sin(i*14)),0,2*PI)
  ctx.fill()
 }
 ctx.restore()
}

function slick(ctx,width,t){
 const light=ctx.createLinearGradient(-width,0,width,0)
 const drift=.06*sin(t*2.1)
 for(const [position,color] of [
  [0,'#06060b'],[.1,'#151021'],[.17,'#583689'],[.24,'#202549'],
  [.32+drift,'#509aab'],[.4+drift,'#101425'],[.55,'#020307'],
  [.72,'#07070e'],[.82,'#542e60'],[.89,'#ac875c'],[.94,'#152329'],[1,'#030508']
 ])light.addColorStop(position,color)
 return light
}

function drip(ctx,t,length,width){
 const phase=t%1
 const neck=clamp((phase-.56)/.2)
 const drop=phase>.76
 const y=length*(.12+.88*pow(Math.min(phase,.76)/.76,1.65))
 const r=width*(.54+.46*clamp(phase*3))
 const thin=width*(.54-.49*neck)
 const end=drop?y*pow((1-phase)/.24,4):y
 ctx.fillStyle=slick(ctx,width,t)
 ctx.beginPath()
 ctx.moveTo(-width*1.7,0)
 ctx.bezierCurveTo(-thin,4,-thin,end*.7,-thin,end)
 ctx.quadraticCurveTo(0,end+thin,thin,end)
 ctx.bezierCurveTo(thin,end*.7,thin,4,width*1.7,0)
 ctx.fill()
 ctx.save()
 ctx.translate(0,y+(drop?pow((phase-.76)/.24,2)*72:0))
 ctx.globalAlpha=clamp((1-phase)*10)
 ctx.beginPath()
 ctx.ellipse(0,0,r,r*1.35,0,0,PI*2)
 ctx.fill()
 const gloss=ctx.createRadialGradient(-r*.34,-r*.62,0,0,0,r*1.25)
 gloss.addColorStop(0,'#eeffff')
 gloss.addColorStop(.17,'#88cee9aa')
 gloss.addColorStop(.46,'#03020bd9')
 gloss.addColorStop(.85,'#05040cb0')
 gloss.addColorStop(1,'#9965bc66')
 ctx.fillStyle=gloss
 ctx.fill()
 ctx.restore()
}

export function paintCorruption(ctx,w,h,t,dialog){
 const width=dialog?w-48:w-220
 const height=dialog?h-16:h-170
 const growth=1-pow(1-clamp(t/.74),3)
 ctx.save()
 ctx.translate(dialog?24:110,dialog?8:120)
 const depth=dialog?10:Math.min(52,width*.085)
 const reach=width*(dialog ? .33 : .39)
 // Upper left grip. Its underside runs just above the file title.
 ctx.save()
 ctx.translate(0,dialog?13:-3)
 arm(ctx,t,reach*.83,depth,dialog?11:14,growth)
 ctx.restore()
 // Lower right grip curls back toward the body of the document.
 ctx.save()
 ctx.translate(width,dialog?height-11:135)
 ctx.scale(-1,-1)
 arm(ctx,t+2.7,reach,depth*1.16,dialog?12:17,1-pow(1-clamp((t-.12)/.84),3))
 ctx.restore()
 // A smaller arm folds around the right edge between the stamp and excerpt.
 if(!dialog){
  ctx.save()
  ctx.translate(width,53)
  ctx.scale(-1,.68)
  arm(ctx,t*1.3+4,reach*.54,depth*.63,9,1-pow(1-clamp((t-.23)/.8),3))
  ctx.restore()
 }
 ctx.translate(width-(dialog?width*.24:4),0)
 for(const [x,delay,length,r] of [[-10,.41,17,3],[0,.21,68,6],[10,.65,36,4]]){
  ctx.save()
  ctx.translate(x,0)
  drip(ctx,t*.38+delay,length,r)
  ctx.restore()
 }
 const pool=ctx.createRadialGradient(-6,-2,1,0,2,20)
 pool.addColorStop(0,'#77979f')
 pool.addColorStop(.17,'#272442')
 pool.addColorStop(.33,'#070610')
 pool.addColorStop(.75,'#030407')
 pool.addColorStop(.94,'#423957')
 pool.addColorStop(1,'#0b0914')
 ctx.fillStyle=pool
 ctx.beginPath()
 ctx.moveTo(-21,1)
 ctx.bezierCurveTo(-12,-6,3,-2+sin(t*2),19,0)
 ctx.bezierCurveTo(14,8,7,3,0,7+sin(t*3))
 ctx.bezierCurveTo(-8,3,-13,9,-21,1)
 ctx.fill()
 ctx.restore()
}

