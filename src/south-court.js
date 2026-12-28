import {PI,random,platform} from './site.js'
import {stucco,metal,greenery,stone,mat,paint} from './geometry.js'
import {flagBase,courtBeds} from './plaza.js'
import {banner} from './sports-details.js'
import {hedgerow} from './roadside.js'

const randomShade=random(6399)
const white='#e9e9e4',ivory='#f7f7f0',base='#bebebb',silver='#b7bdc2'
function cloudStone(){
 // Shallow scrolls on the carved balustrade. Spacing visible on 4855499 / 2.
 const map=paint(768,208,(g,w,h)=>{
   g.fillStyle='#edeee9';g.fillRect(0,0,w,h)
   for(let z of [1,0]){
     g.save();g.translate(0,z*6)
     g.strokeStyle=z?'#c6c7bf':'#fcfcf7';g.lineCap='round';g.lineWidth=8
     g.strokeRect(14,12,w-28,h-29)
     for(let s of [-1,1]){
       g.save();g.translate(w*.5,h*.53);g.scale(s,1)
       g.beginPath();g.moveTo(0,13)
       g.bezierCurveTo(88,87,119,-60,225,-27);g.bezierCurveTo(264,-3,264,56,308,24)
       g.bezierCurveTo(331,4,314,-14,292,-9);g.stroke()
       g.beginPath();g.moveTo(0,-9)
       g.bezierCurveTo(85,45,147,-105,244,-41);g.stroke()
       g.beginPath();g.arc(173,20,31,-2.12,2.83);g.stroke()
       g.beginPath();g.moveTo(164,49);g.lineTo(90,57);g.quadraticCurveTo(122,33,153,34);g.stroke()
       g.restore()
     }
     g.restore()
   }
 })
 return mat('#ffffff',{map,roughness:.79})
}
function terrace(q){
 const relief=cloudStone()
 const h=.867
 const post=(p,x,z)=>{
   p.box(x,h+.555,z,.202,1.134,.207,white,stone)
   p.box(x,h+.112,z,.264,.214,.244,base,stone,false)
   p.box(x,h+1.02,z,.251,.062,.245,ivory,stone,false)
   p.box(x,h+1.177,z,.213,.289,.21,white,stone,false)
   p.box(x,h+1.331,z,.236,.052,.233,ivory,stone,false)
   for(let k=0;k<3;k++)p.box(x,h+1.085+.087*k,z,.215,.031,.216,'#ddddda',stone,false)
 }
 function rail(p,n,w){
   for(let i=0;i<=n;i++){
    const x=(i-n/2)*w
    post(p,x,0)
    if(i===n)break
    const s=x+w/2
    p.box(s,h+.163,0,w-.14,.147,.164,white,stone)
    p.box(s,h+.432,0,w-.151,.441,.098,white,stone)
    p.plane(s,h+.432,.051,w-.199,.42,relief)
    p.box(s,h+.664,0,w-.132,.092,.152,white,stone)
    p.box(s,h+.897,0,w-.132,.084,.156,white,stone)
    for(let u of [-.482,0,.482])p.box(s+u,h+.793,0,.095,.161,.094,ivory,stone,false)
    p.box(s,h+.831,0,.192,.065,.112,white,stone,false)
   }
 }
 q.box(0,h*.49,0,4.63,h,2.658,'#c8c5bf',stone)
 q.box(0,h-.054,0,4.719,.108,2.767,ivory,stone)
 q.box(0,.099,0,4.916,.197,2.914,'#dededb',stone)
 q.block(0,0,4.667,2.662,-.8,h)
 platform(q.f,0,0,4.7,2.732,q.y+h,'dais')
 for(const side of [1,-1]){
   rail(q.at(0,side*1.214,side===1?0:PI),3,1.42)
   // Flights in both directions, between the two stone balustrades.
   const a=q.at(side*2.307,0,side===1?0:PI)
   for(let j=0;j<6;j++){
     const x=(j+.5)*.258,y=h-j*h/6
     a.box(x,y*.5,0,.26,y,2.371,'#d5d4ce',stone)
     a.box(x,y-.022,0,.269,.043,2.378,ivory,stone,false)
     a.box(x,y-.079,0,.272,.021,2.329,'#a6a59f',stone,false)
   }
   for(const sign of [-1,1]){
     const z=sign*1.173
     for(let i=1;i<=4;i++){
       const x=.373*i
       a.box(x,h+.431-x*.54,z,.099,.833,.111,white,stone)
     }
     const top=[-.051,h+.887,z],low=[1.62,h+.072,z]
     a.beam(top,low,.069,ivory,stone,true)
     a.beam([0,h+.236,z],[1.57,.236,z],.099,white,stone,true)
     a.box(1.62,.534,z,.155,1.066,.156,ivory,stone)
     a.block(.772,z,1.692,.158,0,1.9)
   }
   platform(a.f,.751,0,1.595,2.351,x=>q.y+Math.min(h,Math.max(0,6-Math.floor((x+.751)/.258))*h/6),'dais')
 }
 q.cyl(0,1.069,-.192,.225,.433,base,metal)
 q.cyl(0,5.879,-.192,.094,9.51,silver,metal)
 q.cyl(0,12.121,-.192,.068,8.506,'#c2c8ce',metal)
 q.cyl(0,16.24,-.192,.109,.077,white,metal)
 q.cyl(.077,9.125,-.206,.011,13.998,'#dadad5',metal,false)
 q.ball(0,16.374,-.192,.207,.2,.207,'#ddbb51',metal)
 q.block(0,-.192,.223,.223,0,16.12)
 banner(q,.085,-.192,q.y+15.933,'南区广场')
 for(let i of [-1,1]){
   let v=q.at(0,i*2.155)
   hedgerow(v,7.81,1.3,.41,['#58712e','#516e2a','#5f7c37'])
   v.box(0,.039,i*.703,7.946,.127,.126,'#aeb0a6',stone)
 }
}
export function squareDetails(p){
 for(const [u,v,d] of courtBeds){
   const q=p.at(u,v),r=1.112,len=d-2*r
   // The wood does not wrap the curved ends. A light, radiused concrete
   // shell and a darker inset are separate solids to keep the rim continuous.
   for(const side of [-1,1]){
     let z=len*side*.5
     q.cyl(0,.225,z,r,.45,white,stucco,true)
     q.cyl(0,.45,z,r-.196,.032,'#625139',stucco,false)
     q.cyl(0,.155,z,r+.021,.094,'#c9c6c0',stucco,false)
     const n=Math.ceil(len/.108)
     for(let j=0;j<n;j++){
       const t=(j+.5)/n*len-len*.5
       const c=['#8c5034','#a6673c','#a36339','#975f3b'][Math.floor(randomShade()*4)]
       q.box(side*(r-.153),.49,t,.387,.078,len/n-.008,c,stucco,false)
       q.box(side*(r+.027),.273,t,.059,.371,len/n-.008,c,stucco,false)
     }
   }
   q.box(0,.224,0,2*r,.448,len,white,stucco)
   q.box(0,.446,0,2*r-.393,.042,len,'#5c4836',stucco,false)
   if(len>1.5)hedgerow(q.at(0,0,PI/2,.31),len+.777,1.192,.516,['#556927','#728a48','#68732c'],false)
   q.block(0,0,2*r-.07,d-.61,0,.57)
   if(len>=5.19){
     for(let j of [-1,1])for(let k=0;k<3;k++){
       const a=k*PI*2/3
       q.beam([Math.cos(a)*.67,.43,j*1.81+Math.sin(a)*.68],[0,1.67,j*1.81],.019,'#886549',metal,false,false)
     }
   }
   const cover=q.at(u>0?-.095:.132,-.5*d-.491)
   cover.box(0,.009,0,.631,.021,.294,'#7d8584',metal,false)
   for(let i=-5;i<=5;i++)cover.box(i*.051,.022,0,.024,.006,.231,'#3b4247',metal,false)
 }
 for(const [a,b] of [[-23.667,.793],[9.072,23.52]]){
   for(const z of [33.107,38.621]){
     let q=p.at((a+b)*.5,z)
     q.box(0,.089,0,b-a,.179,1.16,'#c6c4ba',stone)
     q.box(0,.176,0,b-a-.29,.043,.972,'#545037',greenery,false)
     q.block(0,0,b-a,1.16,0,.219)
     if(z<36)hedgerow(q.at(0,0,0,.136),b-a-.49,1.04,.669,['#254d21','#386323','#51622f'],false)
   }
 }
 terrace(p.at(...flagBase))
}
