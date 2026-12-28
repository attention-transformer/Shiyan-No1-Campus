// Main climb. Distances below are in metres along the same centre line as
// the height constraints, including the turn behind the old gym. Images
// in 4653857 at 03:58–04:06 show a wall on one side and an open iron fence
// on the other. The height of that wall and the number of bays are estimates.
import * as T from 'three'
import {ground,PI,mix,random,smooth} from './site.js'
import {pen,metal,mat,mesh,stucco,tune} from './geometry.js'
import {rubble} from './random-rubble.js'
import {board} from './bulletins.js'
import {swanNeck} from './trackside.js'
import {hang} from './groundcover.js'
import {gardenEntry,gateLeft,gateRight} from './garden-entry.js'
const rng=random(62145),vary=(a,b)=>mix(a,b,rng())
const iron='#33332f',warm='#a49984',ochre='#dea744',zinc='#777d72',oxide='#67493d'
import {atGrade,traveled,railOffset,railCap} from './ascent-plan.js'
export {atGrade}
function xyz(s,d,h=0){
 const [x,z]=atGrade(s,d)
 return [x,ground(x,z)+h,z]
}
function between(a,b,d){
 const [x,y,z]=xyz(a,d),[u,h,v]=xyz(b,d)
 const length=Math.hypot(u-x,v-z)
 const angle=Math.atan2(v-z,u-x)
 return [pen.at((x+u)/2,(z+v)/2,angle,(y+h)/2),length,h-y]
}
function span(a,b,spacing){
 const splits=[a,...traveled.filter(s=>s>a+.01&&s<b-.01),b],v=[a]
 for(let i=1;i<splits.length;i++){
  const m=splits[i-1],n=splits[i],N=Math.ceil((n-m)/spacing)
  for(let j=1;j<=N;j++)v.push(m+(n-m)*j/N)
 }
 return v
}
function wallHeight(s){
 return 2.751+.161*Math.cos(s*.067)+.428*smooth(91,107,s)-.769*smooth(124,146,s)
}
function wallDepth(s){return 4.685+.975*smooth(116,127,s)}
export function skin(pairs,material,name){
 const pos=[],uv=[],idx=[]
 for(const [a,b,u,v,w] of pairs){
   const i=pos.length/3
   if(i)idx.push(i-2,i-1,i,i,i-1,i+1)
   pos.push(...a,...b);uv.push(u,v,u,w)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 const o=mesh(g,material);o.name=name
 return o
}
const dual={side:T.DoubleSide}
function leftWall(stonework,ivy,hedgerow){
 const frond=random(183132)
 const start=25.2,end=traveled.at(-2)-1.85,knots=span(start,end,1.88)
 const face=[],cap=[],gutter=[],edge=[],kerb=[]
 const top=mat('#a7a192',dual),walk=tune(mat('#b1ada2',dual),'ground'),stripe=mat('#9d978c',dual)
 // Counteract small changes in slope at a cross-section with a buried toe.
 for(const s of knots){
  const h=wallHeight(s),d=wallDepth(s)
  const [x,y,z]=xyz(s,d)
  face.push([[x,y-.32,z],[x,y+h,z],s/3.384,(y-.32)*.319,(y+h)*.319])
  cap.push([xyz(s,d-.061,h+.015),xyz(s,d+.683,h+.015),s,0,1])
  gutter.push([xyz(s,3.363,.125),xyz(s,d+.043,.13),s*.57,0,1])
  edge.push([xyz(s,3.363,-.128),xyz(s,3.363,.126),s,0,1])
  kerb.push([xyz(s,3.36,.135),xyz(s,3.447,.135),s,0,1])
 }
 skin(face,stonework,'林荫坡 · 毛石挡墙')
 skin(cap,top,'林荫坡 · 压顶');skin(gutter,walk,'林荫坡 · 路肩')
 skin(edge,stripe,'林荫坡 · 立缘石');skin(kerb,stripe,'林荫坡 · 缘石涂线')
 const anchors=span(start,end,3.22)
 for(let k=1;k<anchors.length;k++){
  const a=anchors[k-1],b=anchors[k],s=(a+b)*.5,h=wallHeight(s),d=wallDepth(s)
  const [p,l,dy]=between(a,b,d+.364),r=Math.atan2(dy,l)
  p.box(0,(h-.95)*.5,.113,l+.063,h+.705,.528,'#766f62',stucco,true,0,0,r)
  p.block(0,0,l+.073,.776,-2,h+.352)
  p.beam([-l/2,wallHeight(a)-dy/2-.04,wallDepth(a)-d-.35],[l/2,wallHeight(b)+dy/2-.04,wallDepth(b)-d-.35],.113,'#854636',stucco,true)
  const drop=s<79?vary(.423,.892):Math.min(h+.16,vary(.94,1.583)),q=p.at(0,-.584,PI)
  q.put(plane,0,h+.189-drop*.48,0,l+.311,drop,1,'#e1e4d8',ivy,false,0,0,-r)
  if(s>20){
   hedgerow(q.at(0,-.42,0,h-.02),l+.18,1.83,vary(.692,1.19),['#52792d','#749432','#497827'],false)
   for(let i=0;i<8;i++){
    const U=((i+frond())/8-.5)*l
    const L=(.79+frond()*.78+Math.sin(U*3.827+s)*.313)*(s<71?1.146:1.421)
    hang(q,U,h+.536-U*dy/l,.133+.376*frond(),.811+frond()*.74,L,i%2?'#96b956':'#8abe44',frond()*.544-.272)
   }
   if(k%2&&s>56)q.put(plane,.28,h+.59-drop*.51,.201,l*.878,drop*1.39,1,'#dbdeb2',ivy,false,.052)
  }
  if(k%5===0&&s>72&&s<120){
    const [u,v,t]=atGrade(s,d-.109)
    const a=pen.at(u,v,t,ground(u,v))
    for(let j=0;j<2;j++){
     const x=j*.326
     a.cyl(x,h*.5,0,.044,h+.166,j?'#c8bb9c':'#7c6a58',metal)
     for(let y=.37;y<h;y+=1.011)a.cyl(x,y,0,.061,.063,zinc,metal,false)
    }
  }
  if(s>91.6&&s<122.54&&Math.abs(wallDepth(b)-wallDepth(a))<.097){
    const [sign,len,t]=between(a,b,d-.019),ang=Math.atan2(t,len),L=Math.hypot(len,t)
    sign.box(0,2.257,0,L+.016,.375,.077,'#8a4536',stucco,false,0,0,ang)
    for(let h of [2.084,2.436])sign.box(0,h,-.033,L+.032,.026,.032,'#bd9050',metal,false,0,0,ang)
  }
 }
 for(let k=0;k<10;k++){
   const s=27.578+k*4.158,[x,z,t]=atGrade(s,wallDepth(s)-.121)
   board(pen.at(x,z,t+PI,ground(x,z)+1.316),k+1,1.744)
 }
 for(let s=31.249;s<153.5;s+=25.734){
   const [x,z,a]=atGrade(s,wallDepth(s)+.37)
   swanNeck(pen.at(x,z,a+PI,ground(x,z)+.49))
 }
 for(let s=27.3;s<125;s+=9.39){
  const [x,z,t]=atGrade(s,3.236),p=pen.at(x,z,t,ground(x,z))
  p.box(0,.011,0,.568,.047,.178,'#7d766a',metal,false,0,0,-.078)
  for(let i=-4;i<=4;i++)p.box(i*.055,.034-i*.0043,0,.026,.008,.154,'#292c28',metal,false)
 }
}
const plane=new T.PlaneGeometry()
function railing(a,b,formal,startPier=true){
 const parts=span(a,b,formal?2.769:2.015)
 for(let k=1;k<parts.length;k++){
  const m=parts[k-1],n=parts[k]
  const [p,len,dy]=between(m,n,railOffset),h=formal?1.133:1.067
  const color=formal?'#262222':'#414949'
  const broad=formal&&k%3===1&&(k!==1||startPier)
  if(formal){
    const ang=Math.atan2(dy,len)
    p.box(0,.033,0,Math.hypot(len,dy)+.057,.513,.67,oxide,stucco,true,0,0,ang)
    p.box(0,.315,0,Math.hypot(len,dy)+.058,.092,railCap,'#816556',stucco,true,0,0,ang)
  }
  const origin=formal?.338:0
  const thick=broad?.587:.087,height=broad?1.81:h
  p.box(-len/2,origin+(height-dy)*.5,0,thick,height,thick,broad?oxide:iron,broad?stucco:metal,true)
  if(broad){
    for(let [y,r,t] of [[1.761,.678,.14],[1.851,.735,.054],[.156,.674,.194]])
     p.box(-len/2,origin+y-dy*.5,0,r,t,r,'#96715b')
    for(let i=1;i<=16;i++)p.box(-len*.5,origin+.092+i*.095-dy*.5,.295,.597,.009,.017,'#9e7b61',stucco,false)
  }
  const line=(y,r)=>p.beam([-len*.5,origin+y-dy*.5,0],[len*.5,origin+y+dy*.5,0],r,color,metal,true,false)
  for(let y of [.12,.743,.916])line(y,y===.916?.025:.016)
  const count=Math.ceil(len/.159)
  for(let j=1;j<count;j++){
   const x=(j/count-.5)*len,y=origin+dy*x/len
   if(broad&&j*len/count<.31)continue
   p.box(x,y+.56,0,.028,.906,.028,color,metal,false)
   if(formal){
    p.put(spear,x,y+1.042,0,.044,.136,.044,iron,metal,false)
    if(j%2===0)for(let s of [-1,1])p.box(x+s*.034,y+.655,0,.147,.021,.026,color,metal,false,0,0,s*.73)
   }
  }
  p.block(0,0,len+.022,formal?.675:.145,-.74,formal?2.13:1.1,'fence')
 }
}
const spear=new T.ConeGeometry(1,1,5)
const tyre=new T.TorusGeometry(.181,.043,5,17)
tyre.rotateY(PI/2)
export function moped(q,c){
 for(const z of [-.552,.54]){
  q.put(tyre,0,.228,z,1,1,1,'#292826',stucco,true)
  q.put(hub,0,.228,z,1,1,1,zinc,metal,false)
  for(let j of [-1,1])q.beam([j*.059,.222,z],[j*.083,.59,z*.641],.022,'#64615a',metal,false)
 }
 q.ball(0,.495,-.326,.433,.394,.734,c,metal)
 q.box(0,.289,.152,.393,.083,.486,'#343537',metal)
 q.ball(0,.714,-.348,.45,.166,.633,'#302e2c',stucco)
 q.beam([0,.365,.374],[0,.888,.291],.068,zinc)
 q.ball(0,.631,.436,.371,.532,.248,c,metal,true,0,-.16)
 q.ball(0,.962,.315,.408,.245,.215,c)
 q.ball(0,.968,.421,.246,.151,.034,'#dae1e4')
 q.box(0,.973,.324,.667,.047,.052,'#202321',metal,false)
 q.ball(0,.569,-.658,.289,.123,.089,'#ac3437',metal,false)
 for(let s of [-1,1]){
  q.beam([s*.255,.968,.31],[s*.336,1.189,.312],.009,iron,metal,false,false)
  q.ball(s*.331,1.19,.318,.14,.083,.054,'#525250',metal,false)
 }
}
const hub=new T.CylinderGeometry(.129,.129,.108,11)
hub.rotateZ(PI/2)
function bays(){
 const slots=span(127.82,150.36,2.752)
 for(let k=1;k<slots.length;k++){
  const [p,len,dy]=between(slots[k-1],slots[k],4.499)
  p.box(-len/2,1.045-dy*.5,.752,.067,2.039,.067,zinc,metal)
  p.beam([-len/2,1.344-dy*.5,.727],[-len/2,2.061-dy*.5,-.533],.041,zinc)
  p.box(0,2.13,0,len+.028,.065,1.751,'#296875',metal,true,0,.109,Math.atan2(dy,len))
  for(let s of [-.863,.863])p.beam([-len/2,2.13-dy*.5-s*.11,s],[len/2,2.13+dy*.5-s*.11,s],.031,'#85a4ad',metal,true,false)
  p.block(0,0,len,1.697,-.21,2.273)
 }
 const colors=['#c0e0e0','#85aca9','#e0c7c8','#323536','#d8d7ca','#aaa39e','#407f8c']
 for(let s=128.41;s<150.18;s+=.836){
  if(rng()<.23)continue
  const [x,z,t]=atGrade(s,4.408)
  const a=pen.at(x,z,t+PI+vary(-.303,.283),ground(x,z)+.137)
  moped(a,colors[Math.floor(rng()*colors.length)])
 }
}
export function masonry(){return rubble()}
export function ascent(stonework,ivy,hedgerow){
 leftWall(stonework,ivy,hedgerow)
 // The tree-covered bank runs all the way down to the fishpond.
 // Only the garden and teaching wing have an iron fence.
 railing(90,gateLeft,true)
 railing(gateRight,188.72,true,false)
 gardenEntry(atGrade)
 bays()
}
