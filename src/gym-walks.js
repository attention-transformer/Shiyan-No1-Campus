// Field-side openings in the school images 4527348 and 4994816, and
// the direction of the old gym seen over the garden in 4518455. The
// covered walk, side path and their destinations are alumni corrections.
// Glass bay counts, stair divisions and the canopy construction are estimates.
import {PI,S,random,platform,ground} from './site.js'
import {metal,glass,curtainGlass,stone,stucco,lit,bulbs,mat,tune,greenery,pen} from './geometry.js'
import {flight,landing,balustrade} from './stairs.js'
import {eastWalk,lastTread,galleryHeight} from './gym-plan.js'
import {rubble} from './random-rubble.js'
import {rockFace} from './road-furniture.js'

const chalk='#d9d8d0',sill='#a3a392',steel='#97a8a4',iron='#425753',warm='#c1b9a9'
const pale=tune(mat(0xffffff,{transparent:true,opacity:.428,depthWrite:false,roughness:.26}),'glass')
const glassShades=['#356663','#396864','#365b58','#365e5c','#3a6364']
const rng=random(41857)
function glassWall(p,z0,z1,steps){
 const n=Math.ceil((z1-z0)/1.53),w=(z1-z0)/n,x=18.982
 // A continuous set of transoms along the gym. Recessed lights, kick
 // plates and glazing follow the landings and keep the original upper windows.
 for(let i=0;i<n;i++){
  const z=z0+(i+.5)*w,h=galleryHeight(z,S),t=h+3.931
  const m=p.at(x,z,-PI*.5,h)
  m.box(0,1.25,-.233,w+.013,5.4,.428,'#c4c7bf')
  m.box(0,1.764,.019,w-.056,2.746,.063,glassShades[(i+steps)%5],curtainGlass,true)
  m.box(0,3.48,.027,w-.056,.582,.086,'#537471',glass,true)
  m.box(0,.42,.072,w,.088,.144,steel,metal)
  m.box(0,1.075,.077,w,.049,.064,steel,metal,false)
  m.box(0,3.153,.068,w,.092,.106,steel,metal)
  m.box(0,3.81,.056,w,.13,.167,iron,metal)
  m.box(-w*.5,1.827,.064,.091,4.379,.11,steel,metal)
  if(i%3===1){
   m.box(0,2.196,.059,.058,1.888,.074,steel,metal,false)
   for(let a of [-1,1])m.box(a*.082,1.532,.106,.022,.283,.044,'#1e3235',metal,false)
  }
  if(z>0&&z<26.6){
   // Back the descending side with masonry. Keep space for the
   // horizontal high windows already present on the end of the gym.
   m.box(0,(4.73-h)*.5,-.585,w+.011,4.73-h,.712,'#bbb6a6')
  }
  if(z<-26.5){
   m.box(0,1.544,-.74,w+.06,3.943,1.119,'#d9d7cb')
   m.block(0,-.491,w,1.791,-.727,3.9)
  }
 }
 p.block(x+.019,(z0+z1)*.5,.208,z1-z0,S-1,4.3)
}
function canopy(p,a,b,extra=false){
 const [y0,y1]=[a,b].map(z=>galleryHeight(z,S))
 const n=Math.max(1,Math.round((b-a)/1.633))
 const d=(b-a)/n,r=(y1-y0)/n,angle=Math.atan2(-r,d),width=4.556
 const x=21.177
 for(let j=0;j<n;j++){
   const y=y0+j*r,z=a+j*d
   const q=p.at(x,z,0,y)
   for(let i of [-1,1]){
    q.box(i*1.138,3.631+.5*r,d*.5,width*.5-.028,.074,Math.hypot(d,r)-.031,'#aac8c8',pale,false,0,angle)
   }
   for(let i of [-1,0,1])q.beam([i*2.259,3.552,0],[i*2.259,3.552+r,d],i?.078:.049,steel,metal,true)
   q.box(0,3.52,0,width,.158,.082,chalk,metal)
   if(j%2===0){
    q.box(2.079,1.697,0,.137,3.91,.14,iron,metal)
    q.box(2.079,.12,0,.244,.457,.24,sill)
    q.beam([2.078,2.906,0],[1.467,3.499,0],.043,steel,metal,true)
    q.block(2.079,0,.222,.201,-.457,3.652)
   }
   if(j%3===0){
    q.box(-.17,3.382,.047,1.32,.086,.169,iron,metal,false)
    q.box(-.17,3.321,.047,1.247,.056,.124,'#f2ebdb',bulbs,false)
   }
 }
 if(extra){
  const q=p.at(x,a,0,y0)
  q.box(0,3.489,-.042,width+.154,.329,.161,iron,metal)
  q.box(0,3.396,-.138,width+.193,.042,.042,chalk)
 }
}
function floor(p,z0,z1,h){
 const z=(z0+z1)*.5,t=.422
 const m=p.at(eastWalk.x,z,0,h)
 landing(m,eastWalk.w,z1-z0,h-t,warm)
 for(let k=-2;k<=2;k++){
   m.box(k*.841,.003,0,.018,.009,z1-z0,'#968b7a',stone,false)
 }
 const n=Math.ceil((z1-z0)/.851)
 for(let i=1;i<n;i++)m.box(0,.005,(i/n-.5)*(z1-z0),eastWalk.w,.012,.015,'#a29a8b',stone,false)
 m.box(1.817,.007,0,.114,.018,z1-z0,'#776f60',metal,false)
}
export function coveredWay(p){
 const {x,w,start,top,rest,run,count,first}=eastWalk
 const t=(top-S)/count
 floor(p,start,first,top)
 glassWall(p,start,first,0);canopy(p,start,first,true)
 const edges=[start,-27,-22,-16,-10,first]
 for(let i=0;i<count;i++){
   const lo=first+i*(run+rest),hi=lo+run,y=top-(i+1)*t
   // Sixteen treads, level landing, another run. The walking surface
   // follows the nosings exactly; camera easing is applied separately.
   const q=p.at(x,hi,0,y)
   flight(q,w,t,16,run,[-1],true)
   q.box(0,-.505,-run*.5,w,1.011,run,warm)
   glassWall(p,lo,hi,i);canopy(p,lo,hi)
   edges.push(hi)
   if(i+1<count){
    floor(p,hi,hi+rest,y)
    glassWall(p,hi,hi+rest,i);canopy(p,hi,hi+rest)
    edges.push(hi+rest)
   }
 }
 const end=lastTread+2.2
 floor(p,lastTread,end,S+.016)
 canopy(p,lastTread,end)
 p.box(x, S+3.464,end,4.536,.26,.122,chalk,metal)
 const q=p.at(23.455,0)
 edges.push(end)
 const pts=edges.map(z=>{const [X,Z]=q.f(0,z);return [X,galleryHeight(z,S),Z]})
 rockFace(pts,([,y],i)=>y+(i===0?.537:i===1?1.016:i>=edges.length-1?1.97:2.262+.116*Math.sin(i)),rubble('#e0dbce'),{name:'体育馆连廊 · 修坡毛石墙',depth:1.81,side:-1,sunk:1.41})
 // Continuous right-hand rail following the landings between stair runs.
 for(let i=5;i<edges.length-1;i++){
  const a=edges[i],b=edges[i+1],Y=galleryHeight(a,S)
  p.beam([22.981,Y+1.041,a],[22.981,galleryHeight(b,S)+1.041,b],.037,'#abb2b2')
  for(let j=0;j<(b-a)/1.6;j++){
    const z=a+j*1.6
    p.beam([22.981,galleryHeight(z,S)+1.041,z],[23.385,galleryHeight(z,S)+1.041,z],.021,steel)
  }
 }
 // A narrow soil strip between the wall coping and rising bank.
 for(let z=-24.4;z<34;z+=.96){
   const h=galleryHeight(z,S)
   p.box(24.866,h-.032,z,1.316,3.356,1.067,'#786a50',stone,false)
   p.ball(25.006,h+1.616,z,1.42,.949+rng()*.81,1.63,rng()>.35?'#66783a':'#557338',greenery)
 }
}
