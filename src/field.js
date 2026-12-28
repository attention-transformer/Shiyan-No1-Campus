import {practiceGoals,sportsFront} from './sports-details.js'
import * as T from 'three'
import {garage} from './garage-plan.js'
import {tennis} from './tennis.js'
import {grandstand} from './grandstand.js'
import {PI,TAU,H,base,roof,platform,random} from './site.js'
import {pen,paint,mat,groundMat,metal,glass,stucco,lit,bulbs,textureGrain} from './geometry.js'

import {paintField,chalk,path,ring} from './paint-field.js'
export {paintField} from './paint-field.js'
const white='#f4f2e8',slab='#e9dfc9',rim='#ced6d9',steel='#8c9391'
function field(){
 practiceGoals()
 const map=paint(4096,2048,(g,w,h)=>{
  g.save();g.scale(w/180,h/100);g.translate(90,52);paintField(g);g.restore();textureGrain(g,w,h,16)
 })
 const turf=groundMat(map)
 turf.userData.pitch=true
 pen.plane(0,0,-2,180,100,turf,true).name='蓝色跑道与条纹草坪'
 for(let s of [-1,1]){
   const f=pen.at(52.5*s,0,s>0?PI/2:-PI/2)
   for(let side of [-1,1]){
     f.cyl(3.66*side,1.22,0,.062,2.44,white)
     f.beam([3.66*side,2.43,0],[3.66*side,.04,-1.96],.04,white)
     f.block(3.66*side,0,.15,.15)
   }
   f.beam([-3.72,2.44,0],[3.72,2.44,0],.061,white)
   f.beam([-3.72,.04,-1.96],[3.72,.04,-1.96],.044,white)
   f.block(0,-1.94,7.3,.15)
   const net=f.at(0,-.98)
   const o=net.plane(0,1.22,0,7.32,3.12,fabric('#edefde',49,20));o.rotateX(.677)
 }
}
const nets=new Map()
function fabric(c,n,k){
 const key=c+n+','+k
 if(nets.has(key))return nets.get(key)
 const map=paint(512,256,(g,w,h)=>{
  g.strokeStyle=c;g.lineWidth=1.45
  for(let i=0;i<=n;i++){g.beginPath();g.moveTo(w*i/n,0);g.lineTo(w*i/n,h);g.stroke()}
  for(let i=0;i<=k;i++){g.beginPath();g.moveTo(0,h*i/k);g.lineTo(w,h*i/k);g.stroke()}
 })
 const m=mat(0xffffff,{map,transparent:true,side:T.DoubleSide,depthWrite:false,opacity:.58})
 nets.set(key,m);return m
}
export function fence(f,len,height=3.8){
 const count=Math.ceil(len/3.7)
 for(let i=0;i<=count;i++)f.cyl(len*(i/count-.5),height/2,0,.05,height,'#176758',metal,false)
 for(const y of [.15,height*.55,height])f.box(0,y,0,len,.066,.06,'#217564',metal,false)
 f.plane(0,height/2,0,len,height,fabric('#276756',Math.floor(len*5),24))
 f.block(0,0,len,.1,-.3,height)
}
export function guard(p,len,h=1.1){
 const n=Math.ceil(len/1.6)
 for(let i=0;i<=n;i++)p.cyl((i/n-.5)*len,h/2,0,.035,h,steel,metal,false)
 for(let i=1;i<4;i++)p.box(0,h*i/3,0,len,.047,.045,i===3?white:steel,metal,false)
 p.block(0,0,len,.09,-.3,h)
}
function hoop(f){
 f.box(0,.24,0,1.25,.48,2,'#166856',metal);f.cyl(0,1.64,.47,.13,3.2,'#196f5b')
 f.block(0,0,1.2,1.9)
 f.beam([0,3,.47],[0,3.6,2.44],.102,'#247456')
 f.beam([0,2.34,.47],[0,3.15,2.44],.053,'#247456')
 f.box(0,3.48,2.46,1.8,1.05,.06,'#ccdede',glass)
 for(let s of [-1,1]){
 f.box(.88*s,3.48,2.5,.045,1.07,.045,white);f.box(0,3.48+s*.516,2.5,1.81,.04,.04,white)
 f.box(.29*s,3.29,2.51,.04,.45,.02,white);f.box(0,3.29+s*.205,2.51,.6,.04,.02,white)
 }
 for(let i=0;i<12;i++){
  const a=i*TAU/12,b=(i+1)*TAU/12
  f.beam([.23*Math.sin(a),3.05,2.84+.23*Math.cos(a)],[.23*Math.sin(b),3.05,2.84+.23*Math.cos(b)],.021,'#f66223',metal,false,false)
  if(i%2===0)f.beam([.22*Math.sin(a),3.04,2.84+.22*Math.cos(a)],[.14*Math.sin(b),2.7,2.84+.14*Math.cos(b)],.012,white,metal,false,false)
 }
}
function court(g,x,z,rot=0){
 g.save();g.translate(x,z);g.rotate(rot)
 g.fillStyle='#086347';g.fillRect(-7.5,-14,15,28)
 g.strokeStyle=chalk;g.lineWidth=.065;g.strokeRect(-7.5,-14,15,28)
 ring(g,0,0,1.8,0,TAU,.065);path(g,[[-7.5,0],[7.5,0]],.073)
 for(let i=0;i<2;i++){
  g.rotate(PI);g.fillStyle='#2053a0';g.fillRect(-2.45,8.2,4.9,5.8);g.strokeRect(-2.45,8.2,4.9,5.8)
  ring(g,0,8.2,1.8,0,TAU,.063);ring(g,0,12.42,6.75,PI,TAU,.075)
  for(let x of [-6.75,6.75])path(g,[[x,12.42],[x,14]],.07)
 }
 g.restore()
}
function arena(){
 const [x0,x1,z0,z1]=roof,D=x1-x0,W=z1-z0
 const f=pen.at(x1,(z0+z1)/2,-PI/2)
 // Keep the track elevation, the playing surface and the net anchors fixed.
 // The uphill end is hollow between the plinth and the suspended court.
 const {west,east,deck,back}=garage
 const mass=(l,r,b,a,y,t)=>pen.box((l+r)*.5,(y+t)*.5,(b+a)*.5,r-l,t-y,a-b,slab)
 mass(x0,x1,z0,back,-1.1,H-.1)
 mass(x0,west,back,z1,-1.1,H-.1)
 mass(east,x1,back,z1,-1.1,H-.1)
 mass(west,east,back,z1,-1.1,2.85)
 mass(west,east,back,z1,deck,H-.1)
 f.box(0,H-.18,-D/2,W+.04,.34,D+.04,'#d5d4ba')
 // Four double rows of short training courts reproduce the compact school layout.
 const baskets=[]
 const fieldMap=paint(3072,1536,(g,w,h)=>{
   g.save();g.scale(w/W,h/D);g.translate(W/2,D)
   g.fillStyle='#043997';g.fillRect(-W/2,-D,W,D)
   for(let j=0;j<4;j++)for(let k=0;k<2;k++){
     const x=-43+j*18.8,z=-12.5-k*24.9
     g.save();g.translate(x,z);g.scale(1.04,.788);court(g,0,0);g.restore()
     for(let s of [-1,1])baskets.push([x,z+s*11.8,s===1?PI:0])
   }
   for(let x of [29,44])for(let z of [-45,-20.5]){
    g.save();g.translate(x,z);g.rotate(PI/2)
    for(let u of [0,7.6]){
     g.fillStyle='#116648';g.fillRect(u-3.25,-6.9,6.5,13.8)
     g.strokeStyle='#d8efe9';g.lineWidth=.057;g.strokeRect(u-3.05,-6.7,6.1,13.4)
     for(let t of [-5.94,-1.98,0,1.98,5.94])path(g,[[u-3.05,t],[u+3.05,t]],.061)
     path(g,[[u,-6.7],[u,6.7]],.058)
    }
    g.restore()
   }
   g.restore();textureGrain(g,w,h,9)
 })
 f.plane(0,H,-D/2,W,D,groundMat(fieldMap),true)
 for(let [x,z,a] of baskets)hoop(f.at(x,z,a,H))
 fence(f.at(-W/2+.25,-D/2,PI/2,H),D-.4)
 fence(f.at(W/2-.25,-13.3,PI/2,H),26.2)
 fence(f.at(W/2-.25,-48.3,PI/2,H),5.56)
 fence(f.at(-7,-.34,0,H),W-14.5)
 fence(f.at(51,-.34,0,H),5.9)
 const ext=pen.at(-129.8,-92.8,0,H)
 tennis(ext)
 ext.box(0,-.23,0,20,.42,35.6,slab)
 for(const side of [-1,1]){
  fence(ext.at(side*9.78,0,PI/2),35.4,3.32)
 }
 fence(ext.at(0,-17.53),19.8,3.32)
 fence(ext.at(0,17.52),12,3.32)
 seniorEntrance()
 sportsFront(f,W)
}
// In the annotated view the opening is between the eighth and ninth
// intervals of the original west fence. The former open corner closes.
function seniorEntrance(){
 const z0=-74.5,z1=33.26,pitch=93.5/26
 const lower=z0+8*pitch,upper=lower+pitch
 const x=-139.62,h=3.8,iron='#15594c'
 for(const [a,b] of [[z0,lower],[upper,z1]])fence(pen.at(x,(a+b)/2,PI/2,H),b-a,h)
 const g=pen.at(x,(lower+upper)*.5,PI/2,H),w=pitch*.5
 // Fold the two mesh leaves into the court. The low sill is flush.
 for(let s of [-1,1]){
  g.box(s*w,1.948,0,.122,3.914,.133,iron,metal)
  g.box(s*w,3.926,0,.151,.072,.161,'#407b65',metal)
  const leaf=g.at(s*(w-.044),-.07,-s*PI*.444)
  const frame=leaf.at(s*1.637*.5,0)
  for(let u of [-.823,.823])frame.box(u,1.213,0,.059,2.266,.064,iron,metal,false)
  for(let y of [.112,1.132,2.307])frame.box(0,y,0,1.656,.056,.067,iron,metal,false)
  frame.plane(0,1.202,0,1.643,2.174,fabric('#226252',14,19))
  frame.block(0,0,1.665,.075,-.081,2.37)
  for(let y of [.371,1.937])g.cyl(s*(w-.049),y,-.061,.059,.154,'#86938b',metal)
  frame.box(.658*s,1.159,.069,.062,.337,.078,'#acb3ae',metal)
 }
 for(let y of [2.489,3.822])g.box(0,y,0,pitch,.091,.127,iron,metal)
 g.plane(0,3.143,0,pitch,1.284,fabric('#256255',22,11))
 g.block(0,0,pitch,.085,2.444,3.87)
}
export function sports(){field();arena();grandstand()}
