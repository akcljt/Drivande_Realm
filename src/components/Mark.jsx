import logo from '../assets/images/Realm_Logo.png'

// Bounds in the original 2000 × 2000 artwork. Keep the star and island still.
const eyes=[
 [104,228,547,386,-9],[174,484,311,561,-7],[403,423,676,541,0],
 [1092,444,1224,512,0],[1327,477,1510,686,49],
 [1442,281,1740,391,10],[1538,465,1869,584,0]
]
const holes=eyes.map(([x,y,r,b])=>'0 0,'+[x,y,r,y,r,b,x,b,x,y].reduce((str,n,i)=>str+n/20+'%'+(i%2?',':' '),'')).join('')
export default function Mark(){
 return <span className="mark" aria-hidden="true">
  <img alt="" src={logo} style={{clipPath:'polygon(evenodd,'+holes+'0 0,100% 0,100% 100%,0 100%)'}}/>
  {eyes.map(([x,y,r,b,angle],i)=>
   <span key={x} className="eyelid" style={{
    left:x/20+'%',top:y/20+'%',width:(r-x)/20+'%',height:(b-y)/20+'%',
    '--angle':angle+'deg','--delay':(i*.39)+'s','--period':(4.6+i*.37)+'s'
   }}>
    <img alt="" src={logo} style={{width:200000/(r-x)+'%',left:-100*x/(r-x)+'%',top:-100*y/(b-y)+'%'}}/>
   </span>)}
 </span>
}
