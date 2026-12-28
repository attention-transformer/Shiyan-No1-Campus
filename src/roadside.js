import {ascent,masonry} from './ascent.js'
import {printBoards} from './bulletins.js'
import {trackside} from './trackside.js'
import {ridgeRoad} from './ridge.js'
import {arenaLot} from './arena-lot.js'
import {verge} from './parking.js'
import * as T from 'three'
import {Pen,pen,metal,mat,scene,stucco,greenery,stone,paint,bulbs,glass} from './geometry.js'
import {roads,ground,random,clamp,PI,TAU,south,base,frame,S,trees,onRoad,levelAt} from './site.js'
const rand=random(337489)
const concrete='#a7a294',rail='#485758',post='#bfbdaa'
const growth=new T.IcosahedronGeometry(.5,1),planes=new T.PlaneGeometry(1,1)
function creeper(){
 const vine=paint(512,384,(g,w,h)=>{
   for(let i=0;i<97;i++){
    const x=rand()*w,t=rand()*5,L=rand()*rand()*h*.87+h*.13
    for(let j=0;j<L;j+=6){
     let a=x+Math.sin(j/49+t)*18,k=j/L
     g.fillStyle=['#455d20','#607931','#344f1a','#748b39','#263d17'][Math.floor(rand()*5)]
     g.beginPath();g.ellipse(a+rand()*17-8,j,4+rand()*4,7+rand()*6,t+j,0,TAU);g.fill()
    }
   }
 })
 return mat(0xffffff,{map:vine,alphaTest:.32,alphaToCoverage:true,side:T.DoubleSide})
}
function ashlar(){
 const map=paint(768,512,(g,w,h)=>{
   g.fillStyle='#414039';g.fillRect(0,0,w,h)
   for(let j=0;j<5;j++){
    let x=-30*rand()
    while(x<w){
     let d=90+59*rand(),y=j*h/5
     let v=97+rand()*56
     g.fillStyle='rgb('+v+','+(v*.97)+','+(v*.87)+')'
     g.beginPath();g.roundRect(x+3,y+2,d-6,h/5-5,7+rand()*9);g.fill()
     g.fillStyle='#fff2d632';g.fillRect(x+9,y+3,d-19,4)
     for(let i=0;i<730;i++){
      const a=x+rand()*(d-6),b=y+rand()*(h/5-5)
      g.fillStyle=rand()>.5?'#3837392b':'#e0d3b32a';g.fillRect(a,b,rand()*4,rand()*4)
     }
     x+=d
    }
   }

 })
 return mat(0xffffff,{map})
}
export function hedgerow(p,len,depth=.76,h=.68,colors=['#455f28','#738536','#485f29'],hard=true){
 const n=Math.max(1,Math.ceil(len/.41))
 p.box(0,h*.297,0,len-.123,.555*h,depth*.456,colors[0],greenery,false)
 for(let i=0;i<n;i++){
  let z=(rand()-.5)*.22*depth,x=(i+.5)*len/n-len*.5
  p.put(growth,x,h*(.51+.04*rand()),z,Math.max(.815,depth*.71),h*(1.01+.179*rand()),depth*1.189,colors[Math.floor(rand()*colors.length)],greenery,false,(rand()-.5)*.779)
 }
 if(hard)p.block(0,0,len,depth,0,h)
}
function retaining(index,start,end,sign,withWall,ivy,ash){
 const road=roads[index]
 const pts=road.stations??road.pts
 for(let n=start;n<end;n++){
  const [x,z]=pts[n],[X,Z]=pts[n+1]
  const D=Math.hypot(X-x,Z-z),a=Math.atan2(Z-z,X-x)
  const F=frame(x,z,a),N=Math.ceil(D/(withWall?3.5:2.4)),len=D/N
  for(let j=0;j<N;j++){
   if(index===0&&n===9&&!withWall&&sign===1&&j>=N-2)continue
   const d=sign*(road.w*.5+(withWall&&index===0&&n<3?3.472:.88)),u=(j+.5)*len
   const [mx,mz]=F(u,d),[A,B]=F(u-len/2,d),[C,L]=F(u+len/2,d)
   if(onAnother(index,mx,mz,4))continue
   const l=ground(A,B),k=ground(C,L),y=(k+l)/2
   const p=pen.at(mx,mz,a,y),h=index===0&&n<3?3.684:clamp(ground(...F(u,d*2.55))-y+.37,.95,4.8)
   if(withWall){
    const top=h+Math.max(.022,(k-l)*.5)
    p.box(0,(top-.77)/2,.03,len+.015,top+.77,.54,concrete,stucco,true)
    p.box(.01,top+.106,0,len+.06,.22,.71,'#c9c3b5')
    p.block(0,0,len,.56,-2,top+.28)
    // Face of the concrete core is offset 0.03 m from its centre line.
    // Keep the dressed side visible on both banks of a switchback.
    const q=p.at(0,.03-sign*.282,sign>0?PI:0)
    q.put(planes,0,(top-.6)*.5,0,len+.006,top+.6,1,'#ffffff',ash,false)
    const ivyDrop=Math.min(top+.18,1.2+rand()*1.6)
    q.put(planes,0,top+.37-ivyDrop*.48,.117,len+.47,ivyDrop,1,'#ffffff',ivy,false)
    hedgerow(q.at(0,-.15,0,top+.19),len,1.14,.65,undefined,false)
   }else{
    for(const v of [.13,.56,.92,1.13])p.beam([-len*.5,v+l-y,0],[len*.5,v+k-y,0],v===1.13?.046:.026,rail,metal,false,false)
    p.box(-len*.5,l-y+.48,0,.141,1.46,.142,post,stucco,false)
    for(let u=0;u<7;u++)p.cyl((u/7-.5)*len,l-y+.51+(k-l)*u/7,0,.02,.83,rail,metal,false)
    p.block(0,0,len,.123,-1,1.23)
   }
  }
 }
}
function onAnother(index,x,z,pad){
 for(let i=0;i<roads.length;i++)if(index!==i){
   const p=roads[i].pts
   for(let j=0;j<p.length-1;j++){
    let [a,b]=p[j],[c,d]=p[j+1],u=c-a,v=d-b
    let t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v))
    if(Math.hypot(x-a-u*t,z-b-v*t)<roads[i].w*.5+pad)return true
   }
 }
 return false
}
export async function roadside(){
 const ivy=creeper(),ash=ashlar()
 // Inside of the hill bend is masonry, the valley side has a low railing.
 await printBoards()
 const rock=masonry()
 ascent(rock,ivy,hedgerow)
 ridgeRoad(rock)
 trackside(rock,hedgerow)
 retaining(0,4,10,-1,true,ivy,rock)
 verge()
 retaining(0,7,10,1,false,ivy,ash)
 await arenaLot(rock)
 for(const side of [-1,1]){
   retaining(10,0,1,side,true,ivy,ash)
   retaining(11,1,9,side,true,ivy,ash)
 }
 const q=new Pen(south,S)
 for(let s of [-1,1]){
   const e=q.f.at(-34+6.02*s,82.439,PI/2)
   hedgerow(new Pen(e,ground(e.x,e.z)),4.64,1.35,.73,['#553631','#843f38','#552932'])
 }
 for(let [u,v,len,rot] of [[-14.218,-27.7,12.533,0],[20,-27.7,22,0],[4.53,79.16,32,0],[23,88.23,18.1,PI/2],[-19,89,19.51,PI/2],[-6,101,35,0]]){
   hedgerow(q.at(u,v,rot),len,1.05,.57)
 }
 for(let [x,z,l,r] of [[-233.17,-82.007,25.1,PI/2],[-233.13,-56.6,14.77,PI/2],[-163,-70.59,43,PI/2],[-214,-33,19,0],[-175,-33,18,0],[91,-19,44,PI/2],[83,-66,26,0]]){
   hedgerow(pen.at(x,z,r,ground(x,z)),l,1.55,.63,undefined,false)
 }
 // Keep the approach to the table tennis hall clear.
 for(let v=60.72;v<=68.21;v+=3.55){
   const x=16.52,y=ground(x,v)
   hedgerow(pen.at(x,v,PI/2,y-.13),3.61,1.15,1.22,undefined,false)
 }
}
